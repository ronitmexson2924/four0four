/**
 * Manages active states on the left vertical measurement ruler gauge
 * and toggles the floating callout cards based on scroll progress.
 */
export class SpecsRuler {
  constructor() {
    this.rulerMarkers = Array.from(document.querySelectorAll('.ruler-marker'));
    this.heroHeader = document.getElementById('heroHeader');
    this.badgePeerReviews = document.getElementById('badgePeerReviews');
    this.badgeAudioHardware = document.getElementById('badgeAudioHardware');
  }

  update(progressPercent) {
    // 1. Update left ruler gauge markers
    let activeIdx = 0;
    if (progressPercent >= 85) activeIdx = 5;
    else if (progressPercent >= 70) activeIdx = 4;
    else if (progressPercent >= 50) activeIdx = 3;
    else if (progressPercent >= 30) activeIdx = 2;
    else if (progressPercent >= 15) activeIdx = 1;
    else activeIdx = 0;

    this.rulerMarkers.forEach((marker, idx) => {
      if (idx === activeIdx) {
        marker.classList.add('active');
      } else {
        marker.classList.remove('active');
      }
    });

    // 2. Hero Header Fade out on scroll
    if (progressPercent > 10) {
      const opacity = Math.max(0, 1 - (progressPercent - 10) / 25);
      this.heroHeader.style.opacity = opacity.toString();
      this.heroHeader.style.transform = `translateX(-50%) translateY(${(progressPercent - 10) * -1.5}px)`;
    } else {
      this.heroHeader.style.opacity = '1';
      this.heroHeader.style.transform = 'translateX(-50%) translateY(0)';
    }

    // 3. Callout Card 1 (Peer Reviews) - Visible during screen dashboard zoom (45% - 72%)
    if (progressPercent >= 45 && progressPercent <= 72) {
      this.badgePeerReviews.classList.add('visible');
    } else {
      this.badgePeerReviews.classList.remove('visible');
    }

    // 4. Callout Card 2 (Peer Audio Hardware) - Visible during side profile view (75% - 90%)
    if (progressPercent >= 75 && progressPercent <= 90) {
      this.badgeAudioHardware.classList.add('visible');
    } else {
      this.badgeAudioHardware.classList.remove('visible');
    }
  }
}
