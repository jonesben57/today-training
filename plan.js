// The Today plan. Edit it in Frank (Training → Edit plan) or by hand; the part between the PLAN and END markers below must stay valid JSON.
globalThis.TODAY_PLAN = /*PLAN*/{
  "timeZone": "Australia/Sydney",
  "week": {
    "Mon": {
      "title": "Upper then Swim 500m",
      "workout": "upper"
    },
    "Tue": {
      "title": "Race-pace laps",
      "run": "90 s per 100 m · 60 s rest · stop when a lap passes 95 s"
    },
    "Wed": {
      "title": "Swim 1km",
      "steady": true
    },
    "Thu": {
      "title": "Legs then 500m swim",
      "workout": "legs"
    },
    "Fri": {
      "title": "Upper then Swim 500m",
      "workout": "upper"
    },
    "Sat": {
      "title": "Rest or easy 1km swim",
      "steady": true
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
        "4 × 8"
      ],
      [
        "Barbell Hip Thrust",
        "3 × 10"
      ],
      [
        "Hamstring Curl",
        "4 × 10"
      ],
      [
        "Leg Extension",
        "3 × 10"
      ],
      [
        "Standing Cable Hip abduction",
        "4 × 10"
      ],
      [
        "calf raises",
        "4 × 10"
      ]
    ],
    "upper": [
      [
        "Incline Dumbbell Bench",
        "3 × 5-10"
      ],
      [
        "Overhand Lat Pulldown",
        "4 × 5-10"
      ],
      [
        "Dips",
        "4 × 5-10"
      ],
      [
        "Chest-Supported Row",
        "3 × 5-10"
      ],
      [
        "overhead tricep extension",
        "3 × 10"
      ],
      [
        "Side Lateral Raise",
        "4 × 10"
      ],
      [
        "Barbell Bicep Curl",
        "3 × 10"
      ],
      [
        "Rear Delt Fly",
        "3 × 10"
      ]
    ]
  },
  "track": {
    "distance": "100 m",
    "rest": "60s",
    "firstWeek": "2026-12-07",
    "startRepeats": 8,
    "addPerWeek": 1,
    "maxRepeats": 13,
    "pool": true
  },
  "steady": {
    "firstWeek": "2026-12-07",
    "startKm": 1,
    "startMinutes": 30,
    "addKm": 0.05,
    "addMinutes": 1,
    "endKm": 2,
    "note": "zone 3",
    "pool": true
  },
  "trainingDay": [
    {
      "time": "6:00am",
      "title": "Snack"
    },
    {
      "time": "6:10am",
      "title": "Warm-up",
      "detail": "10 min easy swim · 3–4 build-up lengths",
      "days": [
        "Tue"
      ]
    },
    {
      "time": "6:20am",
      "title": "Warm-up",
      "detail": "5–10 min easy swim",
      "days": [
        "Thu"
      ]
    },
    {
      "time": "6:30am",
      "title": "Pool laps",
      "track": true
    },
    {
      "time": "6:30am",
      "title": "Swim",
      "steady": true
    },
    {
      "time": "6:30am",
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
      "time": "7:30am",
      "title": "Swim",
      "detail": "1 hour easy",
      "days": [
        "Wed"
      ]
    },
    {
      "time": "7:30am",
      "title": "Swim",
      "detail": "30 min easy",
      "days": [
        "Mon",
        "Fri",
        "Sun"
      ]
    },
    {
      "time": "7:30am",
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
      "time": "8:30am",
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
  ],
  "mode": "swim",
  "other": {
    "week": {
      "Mon": {
        "title": "Upper then Swim 500m",
        "workout": "upper"
      },
      "Tue": {
        "title": "Race-pace laps",
        "run": "90 s per 400 m (3:45/km) · 60 s rest · stop when a lap passes 95 s"
      },
      "Wed": {
        "title": "Swim 1km"
      },
      "Thu": {
        "title": "Steady run then Legs",
        "workout": "legs",
        "steady": true
      },
      "Fri": {
        "title": "Upper then Swim 500m",
        "workout": "upper"
      },
      "Sat": {
        "title": "Rest or easy 1km swim"
      },
      "Sun": {
        "title": "Legs then Swim 500m",
        "workout": "legs"
      }
    },
    "track": {
      "distance": "400 m",
      "rest": "60s",
      "firstWeek": "2026-12-07",
      "startRepeats": 8,
      "addPerWeek": 1,
      "maxRepeats": 13
    },
    "steady": {
      "firstWeek": "2026-12-07",
      "startKm": 5,
      "startMinutes": 30,
      "addKm": 0,
      "addMinutes": 0,
      "endKm": 5,
      "note": "zone 3"
    },
    "trainingDay": [
      {
        "time": "6:00am",
        "title": "Snack"
      },
      {
        "time": "6:10am",
        "title": "Warm-up",
        "detail": "10 min easy jog · 5 min moving stretches · 3–4 build-up runs",
        "days": [
          "Tue"
        ]
      },
      {
        "time": "6:20am",
        "title": "Warm-up",
        "detail": "5–10 min easy jog, or the full 20 min",
        "days": [
          "Thu"
        ]
      },
      {
        "time": "6:30am",
        "title": "Track",
        "track": true
      },
      {
        "time": "6:30am",
        "title": "Run",
        "steady": true
      },
      {
        "time": "6:30am",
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
        "time": "7:30am",
        "title": "Swim",
        "detail": "1 hour easy",
        "days": [
          "Wed"
        ]
      },
      {
        "time": "7:30am",
        "title": "Swim",
        "detail": "30 min easy",
        "days": [
          "Mon",
          "Fri",
          "Sun"
        ]
      },
      {
        "time": "7:30am",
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
        "time": "8:30am",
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
  }
}/*END*/;
