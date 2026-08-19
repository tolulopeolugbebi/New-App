/**
 * Calorie Tracker - Main Application Logic & UI Controller
 */

class CalorieTrackerApp {
  constructor() {
    this.currentDate = new Date();
    this.currentDateStr = storageService.formatDate(this.currentDate);
    this.editingFood = null; // { category, itemId } if in edit mode

    this.initDOM();
    this.initTheme();
    this.bindEvents();
    this.render();
  }

  // --- Initialize DOM References ---
  initDOM() {
    // Header & Date Controls
    this.domThemeToggle = document.getElementById('theme-toggle-btn');
    this.domThemeIcon = document.getElementById('theme-toggle-icon');
    this.domDatePrev = document.getElementById('btn-date-prev');
    this.domDateNext = document.getElementById('btn-date-next');
    this.domDateDisplay = document.getElementById('date-display-text');
    this.domDateSelectorBtn = document.getElementById('btn-date-selector');
    this.domDatePicker = document.getElementById('hidden-date-picker');
    this.domStreakText = document.getElementById('streak-count-text');
    this.domBtnSettings = document.getElementById('btn-settings');
    this.domBtnExport = document.getElementById('btn-export-json');
    this.domBtnImport = document.getElementById('btn-import-json');
    this.domImportFileInput = document.getElementById('import-file-input');

    // Dashboard Overview
    this.domGaugeRemaining = document.getElementById('gauge-remaining-val');
    this.domGaugeRemainingLabel = document.getElementById('gauge-remaining-label');
    this.domGaugeBar = document.getElementById('calorie-gauge-bar');
    this.domStatGoal = document.getElementById('stat-goal-val');
    this.domStatConsumed = document.getElementById('stat-consumed-val');
    this.domStatBurned = document.getElementById('stat-burned-val');

    // Macros
    this.domProteinVal = document.getElementById('macro-protein-val');
    this.domProteinProgress = document.getElementById('macro-protein-progress');
    this.domCarbsVal = document.getElementById('macro-carbs-val');
    this.domCarbsProgress = document.getElementById('macro-carbs-progress');
    this.domFatVal = document.getElementById('macro-fat-val');
    this.domFatProgress = document.getElementById('macro-fat-progress');

    // Water Tracker
    this.domWaterAmount = document.getElementById('water-amount-text');
    this.domWaterTarget = document.getElementById('water-target-text');
    this.domBtnWaterMinus = document.getElementById('btn-water-minus');
    this.domBtnWaterPlus = document.getElementById('btn-water-plus');
    this.domWaterGlassesContainer = document.getElementById('water-glasses-row');

    // Meal Lists
    this.mealContainers = {
      breakfast: document.getElementById('meal-list-breakfast'),
      lunch: document.getElementById('meal-list-lunch'),
      dinner: document.getElementById('meal-list-dinner'),
      snacks: document.getElementById('meal-list-snacks')
    };

    this.mealCalsBadges = {
      breakfast: document.getElementById('cals-badge-breakfast'),
      lunch: document.getElementById('cals-badge-lunch'),
      dinner: document.getElementById('cals-badge-dinner'),
      snacks: document.getElementById('cals-badge-snacks')
    };

    // Exercise List
    this.domExerciseList = document.getElementById('exercise-list-container');
    this.domExerciseTotalBurned = document.getElementById('exercise-total-burned');

    // Trends Chart
    this.domChartContainer = document.getElementById('weekly-chart-svg');
    this.domChartTooltip = document.getElementById('chart-tooltip-box');

    // Modals
    this.domFoodModal = document.getElementById('food-modal');
    this.domFoodModalTitle = document.getElementById('food-modal-title');
    this.domFoodForm = document.getElementById('food-modal-form');
    this.domFoodMealCategory = document.getElementById('food-input-meal');
    this.domFoodName = document.getElementById('food-input-name');
    this.domFoodCalories = document.getElementById('food-input-calories');
    this.domFoodProtein = document.getElementById('food-input-protein');
    this.domFoodCarbs = document.getElementById('food-input-carbs');
    this.domFoodFat = document.getElementById('food-input-fat');
    this.domFoodServing = document.getElementById('food-input-serving');
    this.domFoodPresetsRow = document.getElementById('food-presets-row');

    this.domExerciseModal = document.getElementById('exercise-modal');
    this.domExerciseForm = document.getElementById('exercise-modal-form');
    this.domExerciseName = document.getElementById('exercise-input-name');
    this.domExerciseDuration = document.getElementById('exercise-input-duration');
    this.domExerciseCalories = document.getElementById('exercise-input-calories');
    this.domExercisePresetsRow = document.getElementById('exercise-presets-row');

    this.domSettingsModal = document.getElementById('settings-modal');
    this.domSettingsForm = document.getElementById('settings-modal-form');
    this.domSettingGoal = document.getElementById('setting-input-goal');
    this.domSettingProtein = document.getElementById('setting-input-protein');
    this.domSettingCarbs = document.getElementById('setting-input-carbs');
    this.domSettingFat = document.getElementById('setting-input-fat');
    this.domSettingWater = document.getElementById('setting-input-water');
    this.domBtnResetData = document.getElementById('btn-reset-data');

    // Toast Container
    this.domToastContainer = document.getElementById('toast-container');
  }

  // --- Theme Management ---
  initTheme() {
    const savedTheme = storageService.getTheme();
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcon(savedTheme);
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    storageService.saveTheme(nextTheme);
    this.updateThemeIcon(nextTheme);
    this.showToast(`Switched to ${nextTheme} mode`, 'info');
  }

  updateThemeIcon(theme) {
    if (!this.domThemeIcon) return;
    if (theme === 'light') {
      // Moon icon for switching to dark
      this.domThemeIcon.innerHTML = `
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      this.domThemeToggle.setAttribute('title', 'Switch to Dark Mode');
    } else {
      // Sun icon for switching to light
      this.domThemeIcon.innerHTML = `
        <circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      `;
      this.domThemeToggle.setAttribute('title', 'Switch to Light Mode');
    }
  }

  // --- Event Bindings ---
  bindEvents() {
    // Theme Toggle
    this.domThemeToggle.addEventListener('click', () => this.toggleTheme());

    // Date Navigation
    this.domDatePrev.addEventListener('click', () => this.navigateDate(-1));
    this.domDateNext.addEventListener('click', () => this.navigateDate(1));
    this.domDateSelectorBtn.addEventListener('click', () => {
      if (this.domDatePicker.showPicker) {
        this.domDatePicker.showPicker();
      } else {
        this.domDatePicker.focus();
        this.domDatePicker.click();
      }
    });

    this.domDatePicker.addEventListener('change', (e) => {
      if (e.target.value) {
        const [y, m, d] = e.target.value.split('-');
        this.currentDate = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
        this.currentDateStr = storageService.formatDate(this.currentDate);
        this.render();
      }
    });

    // Water Tracker
    this.domBtnWaterMinus.addEventListener('click', () => this.adjustWater(-1));
    this.domBtnWaterPlus.addEventListener('click', () => this.adjustWater(1));

    // Global Add Food Buttons
    document.querySelectorAll('.btn-open-food-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const category = e.currentTarget.getAttribute('data-meal-category') || 'breakfast';
        this.openFoodModal(category);
      });
    });

    // Add Exercise Button
    document.getElementById('btn-add-exercise').addEventListener('click', () => {
      this.openExerciseModal();
    });

    // Food Form Submit
    this.domFoodForm.addEventListener('submit', (e) => this.handleFoodFormSubmit(e));

    // Exercise Form Submit
    this.domExerciseForm.addEventListener('submit', (e) => this.handleExerciseFormSubmit(e));

    // Settings Modal & Form
    this.domBtnSettings.addEventListener('click', () => this.openSettingsModal());
    this.domSettingsForm.addEventListener('submit', (e) => this.handleSettingsFormSubmit(e));

    // Data Export & Import
    this.domBtnExport.addEventListener('click', () => this.exportData());
    this.domBtnImport.addEventListener('click', () => this.domImportFileInput.click());
    this.domImportFileInput.addEventListener('change', (e) => this.handleFileImport(e));
    this.domBtnResetData.addEventListener('click', () => this.handleResetData());

    // Modal Close buttons
    document.querySelectorAll('.modal-close-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-backdrop');
        if (modal) this.closeModal(modal);
      });
    });

    // Close modal on outside backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeModal(modal);
      });
    });

    // Escape key to close modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.active').forEach(modal => {
          this.closeModal(modal);
        });
      }
    });

    // Render presets into modals
    this.renderFoodPresets();
    this.renderExercisePresets();
  }

  // --- Date Navigation Logic ---
  navigateDate(offsetDays) {
    this.currentDate.setDate(this.currentDate.getDate() + offsetDays);
    this.currentDateStr = storageService.formatDate(this.currentDate);
    this.render();
  }

  // --- Render All App Components ---
  render() {
    this.renderDateDisplay();
    this.renderDashboard();
    this.renderWaterTracker();
    this.renderMeals();
    this.renderExercises();
    this.renderWeeklyChart();
    this.renderStreak();
  }

  // --- Render Date Header ---
  renderDateDisplay() {
    const today = new Date();
    const todayStr = storageService.formatDate(today);

    this.domDatePicker.value = this.currentDateStr;

    let displayFormatted = this.currentDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });

    if (this.currentDateStr === todayStr) {
      this.domDateDisplay.innerHTML = `${displayFormatted} <span class="today-chip">Today</span>`;
    } else {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = storageService.formatDate(yesterday);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = storageService.formatDate(tomorrow);

      if (this.currentDateStr === yesterdayStr) {
        this.domDateDisplay.innerHTML = `${displayFormatted} <span class="today-chip" style="background:rgba(59,130,246,0.15);color:var(--accent-blue-light)">Yesterday</span>`;
      } else if (this.currentDateStr === tomorrowStr) {
        this.domDateDisplay.innerHTML = `${displayFormatted} <span class="today-chip" style="background:rgba(139,92,246,0.15);color:var(--accent-purple-light)">Tomorrow</span>`;
      } else {
        this.domDateDisplay.textContent = displayFormatted;
      }
    }
  }

  // --- Render Dashboard & Meter ---
  renderDashboard() {
    const settings = storageService.getSettings();
    const dayData = storageService.getDayData(this.currentDateStr);
    const totals = storageService.calculateDayTotals(dayData);

    const goal = settings.dailyCalorieGoal || 2000;
    const consumed = totals.consumedCalories;
    const burned = totals.burnedCalories;
    const remaining = goal - consumed + burned;

    // Stat text updates
    this.domStatGoal.textContent = goal.toLocaleString();
    this.domStatConsumed.textContent = consumed.toLocaleString();
    this.domStatBurned.textContent = burned.toLocaleString();

    // Circular Gauge Calculation
    // Total perimeter for circle r=85 is 2 * PI * 85 = ~534.07
    const circumference = 534;
    const netIntake = consumed - burned;
    let progressRatio = Math.max(0, Math.min(1, consumed / goal));
    let strokeOffset = circumference - (circumference * progressRatio);

    if (remaining < 0) {
      this.domGaugeRemaining.textContent = Math.abs(remaining).toLocaleString();
      this.domGaugeRemainingLabel.textContent = 'KCAL OVER';
      this.domGaugeRemaining.style.color = 'var(--accent-rose-light)';
      this.domGaugeBar.classList.add('overflow');
      strokeOffset = 0; // Full red ring
    } else {
      this.domGaugeRemaining.textContent = remaining.toLocaleString();
      this.domGaugeRemainingLabel.textContent = 'KCAL REMAINING';
      this.domGaugeRemaining.style.color = 'var(--text-primary)';
      this.domGaugeBar.classList.remove('overflow');
    }

    this.domGaugeBar.style.strokeDashoffset = strokeOffset;

    // Macronutrient progress bars
    const pGoal = settings.dailyProteinGoal || 140;
    const cGoal = settings.dailyCarbsGoal || 220;
    const fGoal = settings.dailyFatGoal || 65;

    const pPct = Math.min(100, Math.round((totals.protein / pGoal) * 100));
    const cPct = Math.min(100, Math.round((totals.carbs / cGoal) * 100));
    const fPct = Math.min(100, Math.round((totals.fat / fGoal) * 100));

    this.domProteinVal.innerHTML = `<span>${totals.protein}g</span> / ${pGoal}g (${pPct}%)`;
    this.domProteinProgress.style.width = `${pPct}%`;

    this.domCarbsVal.innerHTML = `<span>${totals.carbs}g</span> / ${cGoal}g (${cPct}%)`;
    this.domCarbsProgress.style.width = `${cPct}%`;

    this.domFatVal.innerHTML = `<span>${totals.fat}g</span> / ${fGoal}g (${fPct}%)`;
    this.domFatProgress.style.width = `${fPct}%`;
  }

  // --- Render Water Tracker ---
  renderWaterTracker() {
    const settings = storageService.getSettings();
    const dayData = storageService.getDayData(this.currentDateStr);
    const targetGlasses = settings.waterGoalGlasses || 8;
    const currentGlasses = dayData.water || 0;

    const currentMl = currentGlasses * 250;
    const targetMl = targetGlasses * 250;

    this.domWaterAmount.textContent = `${currentMl} ml`;
    this.domWaterTarget.textContent = `Goal: ${targetGlasses} glasses (${targetMl} ml)`;

    // Render interactive glass icons
    let html = '';
    const renderCount = Math.max(targetGlasses, currentGlasses);
    for (let i = 1; i <= renderCount; i++) {
      const isFilled = i <= currentGlasses;
      html += `
        <div class="water-glass-dot ${isFilled ? 'filled' : ''}" 
             data-glass-index="${i}" 
             title="${i * 250} ml (${i} glass${i > 1 ? 'es' : ''})">
        </div>
      `;
    }
    this.domWaterGlassesContainer.innerHTML = html;

    // Attach click listener directly to each glass
    this.domWaterGlassesContainer.querySelectorAll('.water-glass-dot').forEach(el => {
      el.addEventListener('click', (e) => {
        const clickedIdx = parseInt(e.currentTarget.getAttribute('data-glass-index'), 10);
        // If clicking currently active glass, toggle off to clickedIdx - 1
        const newCount = (clickedIdx === currentGlasses) ? (clickedIdx - 1) : clickedIdx;
        this.setWater(newCount);
      });
    });
  }

  adjustWater(delta) {
    const dayData = storageService.getDayData(this.currentDateStr);
    const newCount = Math.max(0, (dayData.water || 0) + delta);
    this.setWater(newCount);
  }

  setWater(count) {
    storageService.setWater(this.currentDateStr, count);
    this.renderWaterTracker();
    this.showToast(`Water updated: ${count * 250} ml`, 'info');
  }

  // --- Render Meals List ---
  renderMeals() {
    const dayData = storageService.getDayData(this.currentDateStr);
    const categories = ['breakfast', 'lunch', 'dinner', 'snacks'];

    categories.forEach(cat => {
      const container = this.mealContainers[cat];
      const badge = this.mealCalsBadges[cat];
      const items = (dayData.meals && dayData.meals[cat]) ? dayData.meals[cat] : [];

      let catCalories = 0;
      items.forEach(i => catCalories += (i.calories || 0));
      badge.textContent = `${catCalories} kcal`;

      if (items.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <span>No food logged yet</span>
          </div>
        `;
      } else {
        container.innerHTML = items.map(item => `
          <div class="food-item-row" data-item-id="${item.id}" data-category="${cat}">
            <div class="food-info">
              <span class="food-name">${this.escapeHTML(item.name)}</span>
              <div class="food-meta">
                <span>${this.escapeHTML(item.serving || '1 serving')}</span>
                <span class="food-macros-badge">
                  <span class="p">${item.protein || 0}g P</span> • 
                  <span class="c">${item.carbs || 0}g C</span> • 
                  <span class="f">${item.fat || 0}g F</span>
                </span>
              </div>
            </div>
            <div class="food-actions">
              <span class="food-calories">${item.calories} kcal</span>
              <button class="btn-item-action btn-edit-food" title="Edit food" data-id="${item.id}" data-category="${cat}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              </button>
              <button class="btn-item-action btn-delete-food" title="Delete item" data-id="${item.id}" data-category="${cat}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
        `).join('');
      }

      // Bind edit and delete handlers
      container.querySelectorAll('.btn-edit-food').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          const category = e.currentTarget.getAttribute('data-category');
          this.editFoodItem(category, id);
        });
      });

      container.querySelectorAll('.btn-delete-food').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          const category = e.currentTarget.getAttribute('data-category');
          this.deleteFoodItem(category, id);
        });
      });
    });
  }

  // --- Render Exercises List ---
  renderExercises() {
    const dayData = storageService.getDayData(this.currentDateStr);
    const exercises = dayData.exercises || [];

    let totalBurned = 0;
    exercises.forEach(e => totalBurned += (e.calories || 0));
    this.domExerciseTotalBurned.textContent = `-${totalBurned} kcal`;

    if (exercises.length === 0) {
      this.domExerciseList.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <span>No exercises or workouts logged for this day</span>
        </div>
      `;
    } else {
      this.domExerciseList.innerHTML = exercises.map(ex => `
        <div class="exercise-item-row">
          <div class="exercise-info">
            <div class="exercise-icon-small">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>
            </div>
            <div>
              <span class="exercise-name">${this.escapeHTML(ex.name)}</span>
              <div class="exercise-duration">${ex.duration} minutes</div>
            </div>
          </div>
          <div class="food-actions">
            <span class="exercise-burned">-${ex.calories} kcal</span>
            <button class="btn-item-action btn-delete-exercise" data-id="${ex.id}" title="Delete workout">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </div>
      `).join('');

      this.domExerciseList.querySelectorAll('.btn-delete-exercise').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          this.deleteExerciseItem(id);
        });
      });
    }
  }

  // --- Render 7-Day Weekly Analytics SVG Chart ---
  renderWeeklyChart() {
    const recentDays = storageService.getRecentDaysData(7, this.currentDate);
    const settings = storageService.getSettings();
    const targetGoal = settings.dailyCalorieGoal || 2000;

    const width = 800;
    const height = 220;
    const padX = 40;
    const padY = 30;
    const chartW = width - padX * 2;
    const chartH = height - padY * 2;

    const maxVal = Math.max(targetGoal * 1.25, ...recentDays.map(d => Math.max(d.consumedCalories, targetGoal)));
    const colWidth = chartW / recentDays.length;
    const barWidth = Math.min(36, colWidth * 0.45);

    // Goal line Y position
    const goalY = height - padY - ((targetGoal / maxVal) * chartH);

    let barsHTML = '';
    recentDays.forEach((day, idx) => {
      const x = padX + (idx * colWidth) + (colWidth / 2);
      const consumedH = (day.consumedCalories / maxVal) * chartH;
      const consumedY = height - padY - consumedH;
      const burnedH = (day.burnedCalories / maxVal) * chartH;
      const burnedY = height - padY - burnedH;

      const isCurrentSelected = day.dateStr === this.currentDateStr;
      const highlightStroke = isCurrentSelected ? 'stroke="#10b981" stroke-width="2.5"' : '';

      barsHTML += `
        <g class="chart-bar-group" data-date="${day.dateStr}" data-info="${day.dayName} (${day.formattedDate}): Consumed ${day.consumedCalories} kcal, Burned ${day.burnedCalories} kcal, Net ${day.netCalories} kcal">
          <!-- Background hover column -->
          <rect x="${x - (colWidth / 2) + 4}" y="${padY}" width="${colWidth - 8}" height="${chartH}" rx="6" fill="${isCurrentSelected ? 'rgba(16,185,129,0.1)' : 'transparent'}" />
          
          <!-- Consumed Bar -->
          <rect x="${x - barWidth / 2}" y="${consumedY}" width="${barWidth}" height="${consumedH}" rx="4" fill="url(#bar-gradient)" ${highlightStroke} />
          
          <!-- Burned Line/Tick indicator -->
          ${day.burnedCalories > 0 ? `
            <rect x="${x - barWidth / 2}" y="${burnedY}" width="${barWidth}" height="3" fill="#fb7185" rx="1.5" />
          ` : ''}

          <!-- Day Label -->
          <text x="${x}" y="${height - 8}" text-anchor="middle" font-size="12" font-weight="${isCurrentSelected ? '800' : '600'}" fill="${isCurrentSelected ? '#10b981' : 'var(--text-secondary)'}">
            ${day.dayName}
          </text>
        </g>
      `;
    });

    const svgContent = `
      <defs>
        <linearGradient id="bar-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34d399"/>
          <stop offset="100%" stop-color="#059669"/>
        </linearGradient>
      </defs>
      
      <!-- Grid Guide Lines -->
      <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="var(--border-subtle)" stroke-width="1"/>
      <line x1="${padX}" y1="${goalY}" x2="${width - padX}" y2="${goalY}" stroke="rgba(59, 130, 246, 0.5)" stroke-dasharray="4,4" stroke-width="1.5"/>
      <text x="${width - padX + 5}" y="${goalY + 4}" font-size="10" font-weight="600" fill="var(--accent-blue-light)">Target (${targetGoal})</text>

      ${barsHTML}
    `;

    this.domChartContainer.innerHTML = svgContent;

    // Attach interactive tooltips & click-to-jump
    this.domChartContainer.querySelectorAll('.chart-bar-group').forEach(group => {
      group.addEventListener('mouseenter', (e) => {
        const info = group.getAttribute('data-info');
        this.domChartTooltip.textContent = info;
        this.domChartTooltip.classList.add('visible');
      });

      group.addEventListener('mousemove', (e) => {
        const rect = this.domChartContainer.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        this.domChartTooltip.style.left = `${mouseX}px`;
        this.domChartTooltip.style.top = `${mouseY - 40}px`;
      });

      group.addEventListener('mouseleave', () => {
        this.domChartTooltip.classList.remove('visible');
      });

      group.addEventListener('click', (e) => {
        const targetDateStr = group.getAttribute('data-date');
        if (targetDateStr) {
          const [y, m, d] = targetDateStr.split('-');
          this.currentDate = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
          this.currentDateStr = targetDateStr;
          this.render();
          this.showToast(`Jumped to ${group.getAttribute('data-date')}`, 'info');
        }
      });
    });
  }

  // --- Render Streak Badge ---
  renderStreak() {
    const streak = storageService.calculateStreak();
    this.domStreakText.textContent = `${streak} ${streak === 1 ? 'day' : 'days'}`;
  }

  // --- Food Modal Handlers ---
  openFoodModal(category = 'breakfast', editItem = null) {
    this.editingFood = editItem ? { category, itemId: editItem.id } : null;
    this.domFoodModalTitle.textContent = editItem ? 'Edit Food Item' : 'Log Food Item';
    this.domFoodMealCategory.value = category;

    if (editItem) {
      this.domFoodName.value = editItem.name || '';
      this.domFoodCalories.value = editItem.calories || '';
      this.domFoodProtein.value = editItem.protein || 0;
      this.domFoodCarbs.value = editItem.carbs || 0;
      this.domFoodFat.value = editItem.fat || 0;
      this.domFoodServing.value = editItem.serving || '1 serving';
    } else {
      this.domFoodForm.reset();
      this.domFoodMealCategory.value = category;
      this.domFoodServing.value = '1 serving';
    }

    this.openModal(this.domFoodModal);
    setTimeout(() => this.domFoodName.focus(), 150);
  }

  renderFoodPresets() {
    this.domFoodPresetsRow.innerHTML = FOOD_PRESETS.map((preset, idx) => `
      <button type="button" class="preset-chip" data-preset-idx="${idx}">
        ${preset.name} (${preset.calories} kcal)
      </button>
    `).join('');

    this.domFoodPresetsRow.querySelectorAll('.preset-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.getAttribute('data-preset-idx'), 10);
        const p = FOOD_PRESETS[idx];
        if (p) {
          this.domFoodName.value = p.name;
          this.domFoodCalories.value = p.calories;
          this.domFoodProtein.value = p.protein;
          this.domFoodCarbs.value = p.carbs;
          this.domFoodFat.value = p.fat;
          this.domFoodServing.value = p.serving;
          this.domFoodMealCategory.value = p.defaultMeal || this.domFoodMealCategory.value;
        }
      });
    });
  }

  handleFoodFormSubmit(e) {
    e.preventDefault();
    const category = this.domFoodMealCategory.value;
    const name = this.domFoodName.value.trim();
    const calories = parseInt(this.domFoodCalories.value, 10);
    const protein = parseFloat(this.domFoodProtein.value) || 0;
    const carbs = parseFloat(this.domFoodCarbs.value) || 0;
    const fat = parseFloat(this.domFoodFat.value) || 0;
    const serving = this.domFoodServing.value.trim() || '1 serving';

    if (!name || isNaN(calories) || calories < 0) {
      this.showToast('Please enter a valid food name and calories', 'warning');
      return;
    }

    const payload = { name, calories, protein, carbs, fat, serving };

    if (this.editingFood) {
      // If meal category changed during edit, delete old and add to new
      if (this.editingFood.category !== category) {
        storageService.deleteMealItem(this.currentDateStr, this.editingFood.category, this.editingFood.itemId);
        storageService.addMealItem(this.currentDateStr, category, payload);
      } else {
        storageService.updateMealItem(this.currentDateStr, category, this.editingFood.itemId, payload);
      }
      this.showToast(`Updated "${name}"`, 'success');
    } else {
      storageService.addMealItem(this.currentDateStr, category, payload);
      this.showToast(`Logged "${name}" (${calories} kcal)`, 'success');
    }

    this.closeModal(this.domFoodModal);
    this.render();
  }

  editFoodItem(category, itemId) {
    const dayData = storageService.getDayData(this.currentDateStr);
    const item = (dayData.meals[category] || []).find(i => i.id === itemId);
    if (item) {
      this.openFoodModal(category, item);
    }
  }

  deleteFoodItem(category, itemId) {
    if (storageService.deleteMealItem(this.currentDateStr, category, itemId)) {
      this.showToast('Food item removed', 'info');
      this.render();
    }
  }

  // --- Exercise Modal Handlers ---
  openExerciseModal() {
    this.domExerciseForm.reset();
    this.openModal(this.domExerciseModal);
    setTimeout(() => this.domExerciseName.focus(), 150);
  }

  renderExercisePresets() {
    this.domExercisePresetsRow.innerHTML = EXERCISE_PRESETS.map((preset, idx) => `
      <button type="button" class="preset-chip" data-ex-idx="${idx}">
        ${preset.name} (${preset.calories} kcal)
      </button>
    `).join('');

    this.domExercisePresetsRow.querySelectorAll('.preset-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.getAttribute('data-ex-idx'), 10);
        const p = EXERCISE_PRESETS[idx];
        if (p) {
          this.domExerciseName.value = p.name;
          this.domExerciseDuration.value = p.duration;
          this.domExerciseCalories.value = p.calories;
        }
      });
    });
  }

  handleExerciseFormSubmit(e) {
    e.preventDefault();
    const name = this.domExerciseName.value.trim();
    const duration = parseInt(this.domExerciseDuration.value, 10) || 30;
    const calories = parseInt(this.domExerciseCalories.value, 10);

    if (!name || isNaN(calories) || calories < 0) {
      this.showToast('Please enter a valid activity and calories burned', 'warning');
      return;
    }

    storageService.addExerciseItem(this.currentDateStr, { name, duration, calories });
    this.showToast(`Logged workout: ${name} (-${calories} kcal)`, 'success');
    this.closeModal(this.domExerciseModal);
    this.render();
  }

  deleteExerciseItem(exerciseId) {
    if (storageService.deleteExerciseItem(this.currentDateStr, exerciseId)) {
      this.showToast('Workout removed', 'info');
      this.render();
    }
  }

  // --- Settings Modal Handlers ---
  openSettingsModal() {
    const s = storageService.getSettings();
    this.domSettingGoal.value = s.dailyCalorieGoal || 2000;
    this.domSettingProtein.value = s.dailyProteinGoal || 140;
    this.domSettingCarbs.value = s.dailyCarbsGoal || 220;
    this.domSettingFat.value = s.dailyFatGoal || 65;
    this.domSettingWater.value = s.waterGoalGlasses || 8;

    this.openModal(this.domSettingsModal);
  }

  handleSettingsFormSubmit(e) {
    e.preventDefault();
    const goal = parseInt(this.domSettingGoal.value, 10) || 2000;
    const protein = parseInt(this.domSettingProtein.value, 10) || 140;
    const carbs = parseInt(this.domSettingCarbs.value, 10) || 220;
    const fat = parseInt(this.domSettingFat.value, 10) || 65;
    const water = parseInt(this.domSettingWater.value, 10) || 8;

    storageService.saveSettings({
      dailyCalorieGoal: goal,
      dailyProteinGoal: protein,
      dailyCarbsGoal: carbs,
      dailyFatGoal: fat,
      waterGoalGlasses: water
    });

    this.showToast('Daily goals and settings updated!', 'success');
    this.closeModal(this.domSettingsModal);
    this.render();
  }

  // --- Data Management Handlers ---
  exportData() {
    const jsonStr = storageService.exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calorie_tracker_backup_${storageService.formatDate(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.showToast('Data exported successfully!', 'success');
  }

  handleFileImport(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      if (storageService.importDataJSON(content)) {
        this.showToast('Data imported successfully!', 'success');
        this.render();
      } else {
        this.showToast('Failed to import: Invalid JSON file', 'danger');
      }
      this.domImportFileInput.value = '';
    };
    reader.readAsText(file);
  }

  handleResetData() {
    if (confirm('Are you sure you want to reset all log data to initial demo state?')) {
      storageService.resetAllData();
      this.closeModal(this.domSettingsModal);
      this.render();
      this.showToast('Data reset to default', 'info');
    }
  }

  // --- Modal Helpers ---
  openModal(modalEl) {
    modalEl.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeModal(modalEl) {
    modalEl.classList.remove('active');
    document.body.style.overflow = '';
    this.editingFood = null;
  }

  // --- Toast Feedback ---
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"></path></svg>';
    } else if (type === 'danger') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
    } else if (type === 'warning') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    } else {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
    }

    toast.innerHTML = `${iconSvg} <span>${this.escapeHTML(message)}</span>`;
    this.domToastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3200);
  }

  escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

// Initialize Application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new CalorieTrackerApp();
});
