// Tables I and II. Rows are methods, columns follow tasks. All rates are percentages.
const benchmarks = {
  real: {
    name: 'Real world', platform: 'PiPER arm', count: '20 evaluation trials per task and method',
    tasks: ['Pick mug', 'Pick spoon', 'Drop ball', 'Move bar', 'Stack cube'],
    scores: {
      Base: [40,35,65,55,70],
      'DSRL-single': [80,90,70,90,80],
      VideoAgent: [65,85,85,45,85],
      'Direct DPO': [50,75,75,65,80],
      VISPO: [90,95,90,85,80]
    }
  },
  libero: {
    name: 'LIBERO', platform: 'Simulation', count: '100 seeds per task, with two runs averaged for methods that require training',
    tasks: ['Close drawer','Open drawer','Pick book','Pick moka','Pick mug','Pick can','Pick soup','Turn on stove'],
    scores: {
      Base: [59,67,91,46,66,85,72,55],
      'DSRL-single': [51,76,89,49,69,80.5,87,47.5],
      'DSRL-multi': [54,72,81.5,46,71.5,79,77.5,62],
      VideoAgent: [69.5,69,89.5,52.5,76.5,84,81,53.5],
      'Direct DPO': [100,85,91,72,79.5,86,81,77],
      VISPO: [100,86.5,91,93.5,85,90,86.5,79]
    }
  },
  meta: {
    name: 'MetaWorld', platform: 'Simulation', count: '100 seeds per task, with two runs averaged for methods that require training',
    tasks: ['Assembly','Basketball','Bin picking','Door open','Faucet close','Faucet open','Move bar','Pool'],
    scores: {
      Base: [55,46,44,85,86,67,67,57],
      'DSRL-single': [55.5,48.5,64,73.5,98,72.5,46.5,74.5],
      'DSRL-multi': [43,39,72,66,89.5,61.5,72,46],
      VideoAgent: [70.5,63,71.5,88,89.5,85.5,75,58.5],
      'Direct DPO': [77.5,48.5,79,100,98,91.5,78.5,84.5],
      VISPO: [79,80.5,71,100,99.5,96,84,82.5]
    }
  }
};
// Table III. The full model row is derived from the main results.
const ablations = {
  'Reward model': {'Neural network':[87.6,84.9,79], 'Gaussian process':null},
  'Sampling strategy': {'Independent':[87,82.7,72], 'Raw pixels':[88.5,82.5,83], 'V-JEPA 2 embedding':[85.9,83.7,73], 'Optical flow':null}
};
