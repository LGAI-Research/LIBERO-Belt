// Generated from the LaTeX tables of the paper (Tables 2, A3 and J1).
export const SETTINGS = ["Belt · Pick", "Belt · Place", "Held-out speed · Pick", "Held-out speed · Place", "Repetition · Pick", "Repetition · Place", "Unseen depth · Pick", "Unseen depth · Place", "Pause · Pick", "Pause · Place"];
export const MODELS = [
  {"model": "OpenVLA-OFT", "input": "1 frame", "k": 5, "lat": 162.0, "sr": [47.7, 54.9, 5.3, 3.7, 36.9, 34.2, 4.4, 1.7, 5.8, 14.2]},
  {"model": "π0.5", "input": "1 frame", "k": 3, "lat": 92.0, "sr": [46.3, 46.2, 35.3, 16.0, 39.5, 46.8, 10.3, 12.4, 12.1, 25.4]},
  {"model": "GR00T N1.6", "input": "1 frame", "k": 6, "lat": 228.0, "sr": [22.6, 34.1, 9.9, 11.0, 22.2, 44.4, 1.5, 4.3, 0.4, 7.5]},
  {"model": "GR00T N1.7", "input": "1 frame", "k": 7, "lat": 252.0, "sr": [20.2, 29.5, 9.7, 11.8, 13.7, 44.5, 1.0, 1.1, 0.8, 7.9]},
  {"model": "RLDX", "input": "4-frame clip", "k": 7, "lat": 262.0, "sr": [19.2, 34.8, 12.6, 9.0, 10.7, 25.3, 0.0, 0.3, 0.4, 11.2]},
  {"model": "VLANeXt", "input": "1 frame + state window", "k": 9, "lat": 333.0, "sr": [2.7, 1.2, 3.7, 0.8, 0.1, 0.3, 0.0, 0.0, 0.0, 0.0]},
  {"model": "GR00T N1.6", "input": "2 frames", "k": 7, "lat": 248.0, "sr": [50.5, 68.8, 28.6, 33.5, 18.8, 62.8, 1.5, 1.7, 0.0, 8.8]},
  {"model": "OpenVLA-OFT", "input": "2 frames", "k": 6, "lat": 205.0, "sr": [23.2, 56.4, 4.0, 22.9, 24.2, 23.7, 0.7, 1.1, 0.8, 9.2]},
  {"model": "π0.5", "input": "2 frames", "k": 3, "lat": 101.0, "sr": [92.1, 91.7, 67.0, 46.0, 66.2, 77.8, 34.5, 34.2, 37.9, 46.2]},
  {"model": "DynamicVLA", "input": "2 frames", "k": 3, "lat": 86.9, "sr": [94.2, 92.2, 62.0, 46.0, 70.6, 84.7, 39.2, 11.9, 22.5, 32.1]},
  {"model": "PUMA", "input": "5-frame flow", "k": 5, "lat": 166.1, "sr": [72.3, 85.5, 48.6, 62.6, 47.7, 65.9, 8.2, 1.8, 13.3, 15.0]},
  {"model": "πΔ (ours)", "input": "current frame + ΔI₂, ΔI₈", "k": 2, "lat": 69.9, "sr": [97.5, 94.3, 89.3, 67.2, 74.6, 85.9, 57.8, 64.5, 52.5, 47.5]},
  {"model": "πΔ + RTC", "input": "current frame + ΔI₂, ΔI₈, with real-time chunking", "k": 2, "lat": 77.2, "sr": [98.0, 94.9, 89.6, 71.8, 76.1, 85.3, 57.8, 66.1, 50.8, 49.2]}
];
export const REAL = [
  {"model": "π0.5, 1 frame", "pick": [1, 7, 17, 25], "place": [6, 11, 8, 25], "progress": [0.61, 0.73]},
  {"model": "π0.5, 2 frames", "pick": [2, 9, 1, 12], "place": [5, 14, 6, 25], "progress": [0.36, 0.81]},
  {"model": "GR00T N1.6", "pick": [7, 11, 4, 22], "place": [4, 7, 12, 23], "progress": [0.52, 0.6]},
  {"model": "DynamicVLA", "pick": [3, 3, 1, 7], "place": [0, 0, 0, 0], "progress": [0.2, 0.0]},
  {"model": "PUMA", "pick": [1, 7, 4, 12], "place": [2, 6, 3, 11], "progress": [0.42, 0.39]},
  {"model": "πΔ (ours)", "pick": [7, 12, 15, 34], "place": [12, 16, 5, 33], "progress": [0.69, 0.83]}
];
