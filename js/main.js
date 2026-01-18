  (function () {
    // Element references updated to match new markup
    var video = document.getElementById('svVideo');
    var playBtn = document.getElementById('svPlayBtn');
    var ccToggle = document.getElementById('svCcBtn');
    var adToggle = document.getElementById('svAdBtn');
    var speedToggle = document.getElementById('svSpeedBtn');

    var currentTimeEl = document.getElementById('svCurrentTime');
    var durationEl = document.getElementById('svDuration');
    var timeAnnouncement = document.getElementById('svTimecode');

    var seek = document.getElementById('svSeek');
    var captionStrip = document.getElementById('svCaptionStrip'); // optional, may not exist

    var shell = document.querySelector('.sv-shell');

    // Fake timing setup (as in the original)
    var fakeDuration = 45 * 60;
    var fakeTime = 4;
    var playing = false;
    var currentSpeedIndex = 0;
    var speeds = [1.0, 1.25, 1.5];
    var captionsOn = true;
    var adOn = false;

    // Configure the range control to represent the duration
    if (seek) {
      seek.min = 0;
      seek.max = fakeDuration;
      seek.value = fakeTime;
    }

    function formatTime(sec) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      if (m < 10) m = '0' + m;
      if (s < 10) s = '0' + s;
      return m + ':' + s;
    }

    if (durationEl) {
      durationEl.innerHTML = '45:00';
    }
    if (currentTimeEl) {
      currentTimeEl.innerHTML = formatTime(fakeTime);
    }
    if (timeAnnouncement) {
      timeAnnouncement.innerHTML =
        'Timecode: ' + formatTime(fakeTime) + ' / 45:00';
    }

    // Play / Pause
    if (playBtn) {
      playBtn.onclick = function () {
        playing = !playing;
        playBtn.innerHTML = playing ? '❚❚' : '▶';
        try {
          if (video) {
            if (playing) {
              video.play();
            } else {
              video.pause();
            }
          }
        } catch (e) {}
      };
    }

    // Captions toggle
    if (ccToggle) {
      ccToggle.onclick = function () {
        captionsOn = !captionsOn;
        // Use aria-pressed with CSS handling visuals
        ccToggle.setAttribute(
          'aria-pressed',
          captionsOn ? 'true' : 'false'
        );

        // Optional: show/hide a visual caption strip if it exists
        if (captionStrip) {
          captionStrip.style.display = captionsOn ? 'block' : 'none';
        }
      };
    }

    // Audio description toggle
    if (adToggle) {
      adToggle.onclick = function () {
        adOn = !adOn;
        // Use aria-pressed with CSS handling visuals
        adToggle.setAttribute(
          'aria-pressed',
          adOn ? 'true' : 'false'
        );
      };
    }

    // Playback speed toggle
    if (speedToggle) {
      speedToggle.onclick = function () {
        currentSpeedIndex = (currentSpeedIndex + 1) % speeds.length;
        var sp = speeds[currentSpeedIndex];
        speedToggle.innerHTML = sp.toFixed(2).replace('.00', '') + 'x';
        try {
          if (video) {
            video.playbackRate = sp;
          }
        } catch (e) {}
      };
    }

    // Seek interaction (using the native range input)
    if (seek) {
      seek.addEventListener('input', function () {
        var value = parseInt(seek.value, 10);
        if (isNaN(value)) {
          value = 0;
        }
        fakeTime = value;
        if (fakeTime < 0) fakeTime = 0;
        if (fakeTime > fakeDuration) fakeTime = fakeDuration;

        if (currentTimeEl) {
          currentTimeEl.innerHTML = formatTime(fakeTime);
        }
        if (timeAnnouncement) {
          timeAnnouncement.innerHTML =
            'Timecode: ' + formatTime(fakeTime) + ' / 45:00';
        }
      });
    }

    // Fake time progression
    setInterval(function () {
      if (!playing) return;

      fakeTime += 1;
      if (fakeTime > fakeDuration) {
        fakeTime = fakeDuration;
        playing = false;
        if (playBtn) {
          playBtn.innerHTML = '▶';
        }
      }

      if (seek) {
        seek.value = fakeTime;
      }
      if (currentTimeEl) {
        currentTimeEl.innerHTML = formatTime(fakeTime);
      }
      if (timeAnnouncement) {
        timeAnnouncement.innerHTML =
          'Timecode: ' + formatTime(fakeTime) + ' / 45:00';
      }
    }, 1000);

    // Optional fake-focus handling (as in original)
    var focusables = shell
      ? shell.querySelectorAll('[data-role="fake-focus"]')
      : [];

    if (focusables.length) {
      try {
        focusables[0].focus();
      } catch (e) {}
    }

    document.addEventListener('keydown', function (e) {
      if (
        e.key === 'Tab' &&
        document.activeElement &&
        shell &&
        shell.contains(document.activeElement) &&
        focusables.length
      ) {
        e.preventDefault();
        var list = Array.prototype.slice.call(focusables);
        var idx = list.indexOf(document.activeElement);
        if (idx === -1) {
          idx = 0;
        } else {
          idx = (idx + 1) % list.length;
        }
        list[idx].focus();
      }
    });
  })();