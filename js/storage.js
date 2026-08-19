/**
 * Calorie Tracker - Storage Engine (localStorage persistence)
 */

const STORAGE_KEYS = {
  SETTINGS: 'calorietracker_settings_v1',
  LOGS: 'calorietracker_logs_v1',
  THEME: 'calorietracker_theme_v1'
};

const DEFAULT_SETTINGS = {
  dailyCalorieGoal: 2150,
  dailyProteinGoal: 145, // grams
  dailyCarbsGoal: 235,   // grams
  dailyFatGoal: 65,      // grams
  waterGoalGlasses: 8,   // 8 glasses (approx 2000ml)
  theme: 'dark'
};

// Quick food presets for rapid logging
const FOOD_PRESETS = [
  { name: 'Oatmeal & Blueberries', calories: 290, protein: 9, carbs: 54, fat: 4, serving: '1 bowl', defaultMeal: 'breakfast' },
  { name: 'Scrambled Eggs & Toast', calories: 340, protein: 20, carbs: 24, fat: 18, serving: '2 eggs + 1 slice', defaultMeal: 'breakfast' },
  { name: 'Greek Yogurt & Honey', calories: 190, protein: 17, carbs: 22, fat: 3, serving: '200g', defaultMeal: 'breakfast' },
  { name: 'Grilled Chicken & Rice Bowl', calories: 520, protein: 46, carbs: 62, fat: 10, serving: '1 bowl', defaultMeal: 'lunch' },
  { name: 'Tuna Salad Avocado Wrap', calories: 430, protein: 34, carbs: 32, fat: 18, serving: '1 wrap', defaultMeal: 'lunch' },
  { name: 'Salmon Fillet & Quinoa', calories: 580, protein: 42, carbs: 45, fat: 24, serving: '200g salmon + quinoa', defaultMeal: 'dinner' },
  { name: 'Lean Beef Stir Fry', calories: 490, protein: 40, carbs: 38, fat: 16, serving: '1 plate', defaultMeal: 'dinner' },
  { name: 'Whey Protein Shake', calories: 160, protein: 28, carbs: 4, fat: 2, serving: '1 scoop with water', defaultMeal: 'snacks' },
  { name: 'Apple with Peanut Butter', calories: 210, protein: 5, carbs: 26, fat: 11, serving: '1 apple + 1 tbsp PB', defaultMeal: 'snacks' },
  { name: 'Mixed Almonds & Walnuts', calories: 180, protein: 6, carbs: 6, fat: 16, serving: '30g', defaultMeal: 'snacks' }
];

const EXERCISE_PRESETS = [
  { name: 'Running / Jogging', duration: 30, calories: 310 },
  { name: 'Weightlifting / Gym Workout', duration: 45, calories: 240 },
  { name: 'Cycling / Spin Class', duration: 40, calories: 320 },
  { name: 'Brisk Walking', duration: 30, calories: 140 },
  { name: 'HIIT Workout', duration: 25, calories: 260 },
  { name: 'Swimming', duration: 30, calories: 280 }
];

class StorageService {
  constructor() {
    this.initStarterDataIfEmpty();
  }

  // --- Settings Management ---
  getSettings() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : { ...DEFAULT_SETTINGS };
    } catch (e) {
      console.error('Error loading settings from localStorage', e);
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings(newSettings) {
    try {
      const current = this.getSettings();
      const merged = { ...current, ...newSettings };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
      return merged;
    } catch (e) {
      console.error('Error saving settings to localStorage', e);
      return null;
    }
  }

  // --- Theme Management ---
  getTheme() {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    } catch (e) {
      return 'dark';
    }
  }

  saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (e) {
      console.error('Error saving theme', e);
    }
  }

  // --- Logs Management ---
  getAllLogs() {
    try {
      const logs = localStorage.getItem(STORAGE_KEYS.LOGS);
      return logs ? JSON.parse(logs) : {};
    } catch (e) {
      console.error('Error loading logs from localStorage', e);
      return {};
    }
  }

  saveAllLogs(logs) {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
      return true;
    } catch (e) {
      console.error('Error saving logs to localStorage', e);
      return false;
    }
  }

  getDayData(dateStr) {
    const logs = this.getAllLogs();
    if (!logs[dateStr]) {
      logs[dateStr] = {
        meals: {
          breakfast: [],
          lunch: [],
          dinner: [],
          snacks: []
        },
        exercises: [],
        water: 0
      };
      this.saveAllLogs(logs);
    }
    return logs[dateStr];
  }

  saveDayData(dateStr, dayData) {
    const logs = this.getAllLogs();
    logs[dateStr] = dayData;
    return this.saveAllLogs(logs);
  }

  // --- Food Items Helper Methods ---
  addMealItem(dateStr, mealCategory, item) {
    const dayData = this.getDayData(dateStr);
    if (!dayData.meals[mealCategory]) {
      dayData.meals[mealCategory] = [];
    }

    const newItem = {
      id: 'food_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      name: item.name.trim(),
      calories: Math.max(0, parseInt(item.calories, 10) || 0),
      protein: Math.max(0, parseFloat(item.protein) || 0),
      carbs: Math.max(0, parseFloat(item.carbs) || 0),
      fat: Math.max(0, parseFloat(item.fat) || 0),
      serving: item.serving ? item.serving.trim() : '1 serving',
      createdAt: new Date().toISOString()
    };

    dayData.meals[mealCategory].push(newItem);
    this.saveDayData(dateStr, dayData);
    return newItem;
  }

  updateMealItem(dateStr, mealCategory, itemId, updatedFields) {
    const dayData = this.getDayData(dateStr);
    const categoryList = dayData.meals[mealCategory] || [];
    const index = categoryList.findIndex(i => i.id === itemId);

    if (index !== -1) {
      categoryList[index] = {
        ...categoryList[index],
        name: updatedFields.name ? updatedFields.name.trim() : categoryList[index].name,
        calories: updatedFields.calories !== undefined ? Math.max(0, parseInt(updatedFields.calories, 10) || 0) : categoryList[index].calories,
        protein: updatedFields.protein !== undefined ? Math.max(0, parseFloat(updatedFields.protein) || 0) : categoryList[index].protein,
        carbs: updatedFields.carbs !== undefined ? Math.max(0, parseFloat(updatedFields.carbs) || 0) : categoryList[index].carbs,
        fat: updatedFields.fat !== undefined ? Math.max(0, parseFloat(updatedFields.fat) || 0) : categoryList[index].fat,
        serving: updatedFields.serving !== undefined ? updatedFields.serving.trim() : categoryList[index].serving
      };
      this.saveDayData(dateStr, dayData);
      return categoryList[index];
    }
    return null;
  }

  deleteMealItem(dateStr, mealCategory, itemId) {
    const dayData = this.getDayData(dateStr);
    if (dayData.meals[mealCategory]) {
      dayData.meals[mealCategory] = dayData.meals[mealCategory].filter(i => i.id !== itemId);
      this.saveDayData(dateStr, dayData);
      return true;
    }
    return false;
  }

  // --- Exercise Helper Methods ---
  addExerciseItem(dateStr, exercise) {
    const dayData = this.getDayData(dateStr);
    if (!dayData.exercises) dayData.exercises = [];

    const newExercise = {
      id: 'ex_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      name: exercise.name.trim(),
      duration: Math.max(1, parseInt(exercise.duration, 10) || 1),
      calories: Math.max(0, parseInt(exercise.calories, 10) || 0),
      createdAt: new Date().toISOString()
    };

    dayData.exercises.push(newExercise);
    this.saveDayData(dateStr, dayData);
    return newExercise;
  }

  deleteExerciseItem(dateStr, exerciseId) {
    const dayData = this.getDayData(dateStr);
    if (dayData.exercises) {
      dayData.exercises = dayData.exercises.filter(e => e.id !== exerciseId);
      this.saveDayData(dateStr, dayData);
      return true;
    }
    return false;
  }

  // --- Water Intake Helper Methods ---
  setWater(dateStr, count) {
    const dayData = this.getDayData(dateStr);
    dayData.water = Math.max(0, Math.min(20, count));
    this.saveDayData(dateStr, dayData);
    return dayData.water;
  }

  // --- Day Summary Calculations ---
  calculateDayTotals(dayData) {
    let consumedCalories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;

    const meals = dayData.meals || {};
    for (const mealKey in meals) {
      const items = meals[mealKey] || [];
      for (const item of items) {
        consumedCalories += (item.calories || 0);
        protein += (item.protein || 0);
        carbs += (item.carbs || 0);
        fat += (item.fat || 0);
      }
    }

    let burnedCalories = 0;
    const exercises = dayData.exercises || [];
    for (const ex of exercises) {
      burnedCalories += (ex.calories || 0);
    }

    return {
      consumedCalories: Math.round(consumedCalories),
      burnedCalories: Math.round(burnedCalories),
      netCalories: Math.round(consumedCalories - burnedCalories),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      water: dayData.water || 0
    };
  }

  // --- Recent Days Analytics (for Trends Chart) ---
  getRecentDaysData(daysCount = 7, targetDate = new Date()) {
    const result = [];
    const logs = this.getAllLogs();

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(targetDate);
      d.setDate(d.getDate() - i);
      const dateStr = this.formatDate(d);
      const dayData = logs[dateStr] || { meals: {}, exercises: [], water: 0 };
      const totals = this.calculateDayTotals(dayData);

      result.push({
        dateStr,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        formattedDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        isToday: dateStr === this.formatDate(new Date()),
        ...totals
      });
    }

    return result;
  }

  // --- Calculate Consecutive Streak ---
  calculateStreak() {
    const logs = this.getAllLogs();
    let streak = 0;
    const today = new Date();
    let checkDate = new Date(today);

    // Check today first. If no items logged today yet, check if yesterday was logged to preserve streak
    const todayStr = this.formatDate(today);
    const todayData = logs[todayStr];
    const hasTodayLogs = todayData && (
      Object.values(todayData.meals || {}).some(arr => arr.length > 0) ||
      (todayData.exercises && todayData.exercises.length > 0)
    );

    if (hasTodayLogs) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // Check if yesterday had logs
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = this.formatDate(yesterday);
      const yesterdayData = logs[yesterdayStr];
      const hasYesterdayLogs = yesterdayData && (
        Object.values(yesterdayData.meals || {}).some(arr => arr.length > 0) ||
        (yesterdayData.exercises && yesterdayData.exercises.length > 0)
      );
      if (!hasYesterdayLogs) return 0;
      checkDate = yesterday;
    }

    // Iterate backwards
    while (true) {
      const dateStr = this.formatDate(checkDate);
      const dData = logs[dateStr];
      const hasLogs = dData && (
        Object.values(dData.meals || {}).some(arr => arr.length > 0) ||
        (dData.exercises && dData.exercises.length > 0)
      );

      if (hasLogs) {
        if (dateStr !== todayStr || !hasTodayLogs) {
          streak++;
        }
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return Math.max(1, streak);
  }

  // --- JSON Import / Export / Reset ---
  exportDataJSON() {
    const payload = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      logs: this.getAllLogs()
    };
    return JSON.stringify(payload, null, 2);
  }

  importDataJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON format');
      }

      if (parsed.settings) {
        this.saveSettings(parsed.settings);
      }
      if (parsed.logs) {
        this.saveAllLogs(parsed.logs);
      }
      return true;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  }

  resetAllData() {
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.LOGS);
    this.initStarterDataIfEmpty(true);
  }

  // --- Helper Date Formatting ---
  formatDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // --- Preload starter demo data so app looks alive immediately ---
  initStarterDataIfEmpty(force = false) {
    if (!force && localStorage.getItem(STORAGE_KEYS.LOGS)) {
      return; // Already initialized
    }

    const today = new Date();
    const demoLogs = {};

    // 1. Today's active log
    const todayStr = this.formatDate(today);
    demoLogs[todayStr] = {
      meals: {
        breakfast: [
          { id: 'fb_1', name: 'Scrambled Eggs & Avocado Toast', calories: 380, protein: 22, carbs: 28, fat: 19, serving: '2 eggs + 1 sourdough slice' },
          { id: 'fb_2', name: 'Black Coffee with Oat Milk', calories: 45, protein: 1, carbs: 7, fat: 1.5, serving: '1 mug' }
        ],
        lunch: [
          { id: 'fl_1', name: 'Grilled Chicken Caesar Salad Bowl', calories: 520, protein: 48, carbs: 24, fat: 22, serving: '1 large bowl' }
        ],
        dinner: [
          { id: 'fd_1', name: 'Grilled Atlantic Salmon & Jasmine Rice', calories: 590, protein: 44, carbs: 55, fat: 18, serving: '200g fillet + 1 cup rice' }
        ],
        snacks: [
          { id: 'fs_1', name: 'Whey Isolate Protein Shake', calories: 150, protein: 28, carbs: 3, fat: 2, serving: '1 scoop' },
          { id: 'fs_2', name: 'Handful Roasted Almonds', calories: 160, protein: 6, carbs: 5, fat: 14, serving: '25g' }
        ]
      },
      exercises: [
        { id: 'ex_1', name: 'Upper Body Strength Workout', duration: 45, calories: 280 },
        { id: 'ex_2', name: 'Evening Walk in the Park', duration: 25, calories: 110 }
      ],
      water: 6
    };

    // 2. Past 6 days logs for rich weekly analytics chart
    for (let i = 1; i <= 6; i++) {
      const pastDate = new Date(today);
      pastDate.setDate(pastDate.getDate() - i);
      const pastStr = this.formatDate(pastDate);

      const calVariations = [2100, 1950, 2250, 1880, 2050, 2180];
      const pVariations = [140, 130, 155, 125, 142, 150];
      const cVariations = [230, 210, 260, 200, 220, 245];
      const fVariations = [62, 58, 68, 54, 60, 66];
      const exVariations = [350, 200, 420, 150, 300, 380];
      const wVariations = [8, 7, 8, 6, 8, 7];

      const idx = i - 1;
      demoLogs[pastStr] = {
        meals: {
          breakfast: [{ id: `pb_${i}`, name: 'Healthy Breakfast Bowl', calories: Math.round(calVariations[idx] * 0.28), protein: Math.round(pVariations[idx] * 0.25), carbs: Math.round(cVariations[idx] * 0.3), fat: Math.round(fVariations[idx] * 0.25), serving: '1 meal' }],
          lunch: [{ id: `pl_${i}`, name: 'Balanced Meal Box', calories: Math.round(calVariations[idx] * 0.38), protein: Math.round(pVariations[idx] * 0.4), carbs: Math.round(cVariations[idx] * 0.4), fat: Math.round(fVariations[idx] * 0.4), serving: '1 meal' }],
          dinner: [{ id: `pd_${i}`, name: 'Protein & Veggie Dinner', calories: Math.round(calVariations[idx] * 0.34), protein: Math.round(pVariations[idx] * 0.35), carbs: Math.round(cVariations[idx] * 0.3), fat: Math.round(fVariations[idx] * 0.35), serving: '1 meal' }],
          snacks: []
        },
        exercises: [
          { id: `pex_${i}`, name: 'Daily Workout', duration: 40, calories: exVariations[idx] }
        ],
        water: wVariations[idx]
      };
    }

    this.saveSettings(DEFAULT_SETTINGS);
    this.saveAllLogs(demoLogs);
  }
}

// Instantiate global storage service instance
const storageService = new StorageService();
