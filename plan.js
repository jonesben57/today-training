// The Today plan. Edit it in Frank (Training → Edit plan) or by hand; the part between the PLAN and END markers below must stay valid JSON.
globalThis.TODAY_PLAN = /*PLAN*/{
  "timeZone": "Australia/Sydney",
  "week": {
    "Mon": {
      "title": "Upper then Swim 500m",
      "workout": "upper"
    },
    "Tue": {
      "title": "400x5 Run",
      "run": "84 s per 400 m (3:30/km) max heart rate"
    },
    "Wed": {
      "title": "Swim 1km"
    },
    "Thu": {
      "title": "400x5 Run then Legs",
      "workout": "legs",
      "run": "84 s per 400 m (3:30/km) max heart rate"
    },
    "Fri": {
      "title": "Upper then Swim 500m",
      "workout": "upper"
    },
    "Sat": {
      "title": "Swim 1km"
    },
    "Sun": {
      "title": "Legs then Swim 500m",
      "workout": "legs"
    }
  },
  "trainingNote": "2 RIR · 2 min rest between sets",
  "workouts": {
    "legs": [
      [
        "Squat",
        "1 × 5-10"
      ],
      [
        "Hamstring Curl",
        "4 × 10"
      ],
      [
        "Leg Extension",
        "4 × 10"
      ],
      [
        "Glute Kickback",
        "4 × 10"
      ],
      [
        "Standing Cable Hip abduction",
        "4 × 10"
      ]
    ],
    "upper": [
      [
        "Overhand Lat Pulldown",
        "3 × 5-10"
      ],
      [
        "Incline Dumbbell Bench",
        "3 × 5-10"
      ],
      [
        "Chest-Supported Row",
        "3 × 5-10"
      ],
      [
        "Dips",
        "3 × 5-10"
      ],
      [
        "Barbell Bicep Curl",
        "2 × 10"
      ],
      [
        "Rear Delt Fly",
        "2 × 10"
      ],
      [
        "Side Lateral Raise",
        "3 × 10"
      ]
    ]
  },
  "track": {
    "distance": "400 m",
    "rest": "60 s rest",
    "firstWeek": "2026-11-23",
    "startRepeats": 5,
    "addPerWeek": 1,
    "maxRepeats": 13
  },
  "trainingDay": [
    {
      "time": "5:45am",
      "title": "Snack"
    },
    {
      "time": "6:00am",
      "title": "Track",
      "track": true
    },
    {
      "time": "6:00am",
      "title": "Gym",
      "gym": true,
      "days": [
        "Mon",
        "Tue",
        "Wed",
        "Fri",
        "Sat",
        "Sun"
      ]
    },
    {
      "time": "6:00am",
      "title": "Swim",
      "detail": "30 min easy",
      "days": [
        "Wed",
        "Sat"
      ]
    },
    {
      "time": "7:00am",
      "title": "Swim",
      "detail": "30 min easy",
      "days": [
        "Mon",
        "Fri",
        "Sat",
        "Sun"
      ]
    },
    {
      "time": "7:00am",
      "title": "Gym",
      "gym": true,
      "days": [
        "Tue",
        "Wed",
        "Thu",
        "Sat"
      ]
    },
    {
      "time": "8:00am",
      "title": "Breakfast"
    },
    {
      "time": "9am–1pm",
      "title": "University",
      "days": [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri"
      ]
    },
    {
      "time": "1pm–2pm",
      "title": "Lunch"
    },
    {
      "time": "2pm–5pm",
      "title": "University",
      "days": [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri"
      ]
    },
    {
      "time": "7pm–8pm",
      "title": "Dinner"
    },
    {
      "time": "10:00pm",
      "title": "Sleep"
    }
  ],
  "restDay": [
    {
      "time": "6am-8am",
      "title": "Breakfast"
    },
    {
      "time": "9am–1pm",
      "title": "University",
      "days": [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri"
      ]
    },
    {
      "time": "1pm–2pm",
      "title": "Lunch"
    },
    {
      "time": "2pm–5pm",
      "title": "University",
      "days": [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri"
      ]
    },
    {
      "time": "7pm–8pm",
      "title": "Dinner"
    },
    {
      "time": "10:00pm",
      "title": "Sleep"
    }
  ]
}/*END*/;
