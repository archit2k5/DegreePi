import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../utils/api.js';
import confetti from 'canvas-confetti';
import {
  X,
  Play,
  Pause,
  CheckCircle,
  Video,
  ExternalLink,
  Sparkles,
  Clock,
  Building2,
} from 'lucide-react';

export function LecturePlayerModal({ lecture, onClose, onActivityUpdated }) {
  const [playerReady, setPlayerReady] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const playerRef = useRef(null);
  const intervalRef = useRef(null);
  const lastTrackedProgressRef = useRef(0);
  const containerId = useRef(`yt-player-${Math.random().toString(36).substring(2, 9)}`);

  // Progress sync function (throttled)
  const syncProgress = async (percent, forcedStatus) => {
    if (!lecture?._id) return;
    const cleanPercent = Math.min(100, Math.max(0, Math.round(percent)));
    
    // Only send if changed by at least 2% or forced (pause / completion)
    if (Math.abs(cleanPercent - lastTrackedProgressRef.current) < 2 && !forcedStatus) {
      return;
    }

    lastTrackedProgressRef.current = cleanPercent;

    try {
      await apiRequest('/api/activity/track', {
        method: 'POST',
        body: JSON.stringify({
          contentType: 'lecture',
          contentId: lecture._id,
          collegeId: lecture.collegeId?._id || lecture.collegeId,
          progressPercent: cleanPercent,
          status: forcedStatus || (cleanPercent >= 90 ? 'completed' : cleanPercent > 0 ? 'in_progress' : 'started'),
        }),
      });
      if (onActivityUpdated) onActivityUpdated();
    } catch (err) {
      console.warn('Video progress sync warning:', err.message);
    }
  };

  // Initialize YouTube IFrame API
  useEffect(() => {
    if (!lecture?.youtubeVideoId) return;

    let isMounted = true;

    function initPlayer() {
      if (!window.YT || !window.YT.Player) {
        setTimeout(initPlayer, 100);
        return;
      }

      if (!isMounted) return;

      playerRef.current = new window.YT.Player(containerId.current, {
        videoId: lecture.youtubeVideoId,
        playerVars: {
          autoplay: 1,
          modestbranding: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (!isMounted) return;
            setPlayerReady(true);
            const totalDur = event.target.getDuration();
            setDuration(totalDur);
            // Track initial start
            syncProgress(1, 'started');
          },
          onStateChange: (event) => {
            if (!isMounted) return;
            // YT.PlayerState: PLAYING = 1, PAUSED = 2, ENDED = 0
            if (event.data === 1) {
              setIsPlaying(true);
            } else if (event.data === 2) {
              setIsPlaying(false);
              // Throttled requirement: write immediately on pause
              const cur = event.target.getCurrentTime();
              const dur = event.target.getDuration();
              if (dur > 0) {
                const pct = (cur / dur) * 100;
                syncProgress(pct, pct >= 90 ? 'completed' : 'in_progress');
              }
            } else if (event.data === 0) {
              setIsPlaying(false);
              setIsCompleted(true);
              setProgressPercent(100);
              syncProgress(100, 'completed');
              try {
                confetti({
                  particleCount: 100,
                  spread: 70,
                  origin: { y: 0.6 },
                });
              } catch (e) {}
            }
          },
        },
      });
    }

    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      window.onYouTubeIframeAPIReady = initPlayer;
    } else {
      initPlayer();
    }

    // Client-side throttled heartbeat timer (every 12 seconds)
    intervalRef.current = setInterval(() => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        const state = playerRef.current.getPlayerState();
        if (state === 1) {
          // Playing
          const cur = playerRef.current.getCurrentTime();
          const dur = playerRef.current.getDuration();
          if (dur > 0) {
            const pct = (cur / dur) * 100;
            setCurrentTime(cur);
            setDuration(dur);
            setProgressPercent(Math.round(pct));
            syncProgress(pct);
          }
        }
      }
    }, 12000); // 12 seconds client-side throttle

    return () => {
      isMounted = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      // On unmount, flush current progress to server
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        try {
          const cur = playerRef.current.getCurrentTime();
          const dur = playerRef.current.getDuration();
          if (dur > 0) {
            const pct = (cur / dur) * 100;
            syncProgress(pct);
          }
          playerRef.current.destroy();
        } catch (e) {}
      }
    };
  }, [lecture]);

  if (!lecture) return null;

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '960px', overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#111827',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f87171',
                flexShrink: 0,
              }}
            >
              <Video size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-brand" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                  {lecture.courseId?.code || 'Lecture'}
                </span>
                {lecture.courseId?.title && (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {lecture.courseId.title}
                  </span>
                )}
              </div>
              <h3
                style={{
                  fontSize: '1.1rem',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  marginTop: '2px',
                }}
              >
                {lecture.title}
              </h3>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            {isCompleted && (
              <span className="badge badge-success" style={{ padding: '4px 10px' }}>
                <CheckCircle size={13} /> Completed
              </span>
            )}
            <button onClick={onClose} className="btn btn-secondary btn-icon btn-sm">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* YouTube Video Embed Container */}
        <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', background: '#000' }}>
          <div
            id={containerId.current}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
            }}
          />
        </div>

        {/* Progress Bar & Controls Footer */}
        <div style={{ padding: '16px 24px', background: '#111827', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <Clock size={14} />
              <span>
                {formatTime(currentTime)} / {formatTime(duration || lecture.durationSeconds)}
              </span>
              <span>•</span>
              <span style={{ color: 'var(--brand-accent)', fontWeight: 600 }}>
                {progressPercent}% Complete
              </span>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              ⚡ Auto-syncing learning progress
            </div>
          </div>

          {/* Live Progress Bar */}
          <div
            style={{
              width: '100%',
              height: '6px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '3px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: isCompleted
                  ? 'var(--success)'
                  : 'linear-gradient(90deg, var(--brand-primary), var(--brand-accent))',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          {lecture.description && (
            <p style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {lecture.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
