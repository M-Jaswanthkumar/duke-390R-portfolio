window.DukeApp = window.DukeApp || {};

(() => {
  'use strict';

  const App = window.DukeApp;
  App.$ = (s, ctx = document) => ctx.querySelector(s);
  App.$$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  let toastTimer = null;
  App.showToast = (msg) => {
    const el = App.$('#toastEl');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  };

  App.DOSSIERS = {
    engine: {
      cat: 'Dossier 01 · Powertrain',
      title: 'LC4c 398.63 cc Engine',
      stat: '46 PS @ 8,500 rpm  |  39 Nm @ 6,500 rpm',
      body: 'The third-generation LC4c single-cylinder engine increases displacement to 398.63 cc with a redesigned cylinder head, optimised airbox volume, and tighter packaging to keep mass centralised inside the trellis frame.',
      specs: [
        ['Valvetrain', 'DOHC, 4-Valve, Liquid-Cooled'],
        ['Transmission', '6-Speed · PASC Slipper Clutch'],
        ['Throttle System', 'Ride-by-Wire with Ride Modes'],
        ['0–100 km/h (est.)', '~5.5 seconds']
      ]
    },
    chassis: {
      cat: 'Dossier 02 · Architecture',
      title: 'Steel Trellis & Subframe',
      stat: '2-Piece Main Frame + Die-Cast Aluminium Rear',
      body: 'KTM retains its signature bright orange tubular steel trellis frame paired with a rigid pressure die-cast aluminium rear subframe, allowing an offset rear shock mount that frees space for a larger airbox and lower seat.',
      specs: [
        ['Frame Material', 'Powder-Coated Steel Trellis'],
        ['Subframe', 'Pressure Die-Cast Aluminium'],
        ['Wheelbase', '~1,357 mm'],
        ['Finish', 'KTM Orange Signature Coat']
      ]
    },
    suspension: {
      cat: 'Dossier 03 · Damping',
      title: 'WP APEX Suspension',
      stat: '43 mm USD Fork  |  Offset Monoshock',
      body: 'Up front, 43 mm open-cartridge WP APEX upside-down forks offer 5-click compression and rebound adjustability. At the rear, the offset split-piston white-spring monoshock tunes rebound and preload for city bumps or fast corners.',
      specs: [
        ['Front Travel', '150 mm'],
        ['Rear Travel', '150 mm'],
        ['Front Adjust', 'Compression & Rebound (5 clicks)'],
        ['Rear Adjust', 'Rebound + Preload']
      ]
    },
    brakes: {
      cat: 'Dossier 04 · Stopping Power',
      title: '320 mm Radial Brakes',
      stat: 'Front 320 mm Disc  |  Supermoto ABS',
      body: 'Larger rotors mount directly to lighter wheel hubs to lower unsprung rotating mass, aiding turn-in response and fade resistance during repeated spirited braking zones.',
      specs: [
        ['Front Rotor', '320 mm floating disc, 4-piston radial'],
        ['Rear Rotor', '240 mm disc, floating caliper'],
        ['Electronic Aids', 'Cornering ABS & Supermoto Mode'],
        ['Tyres', '110/70 R17 (F) · 150/60 R17 (R)']
      ]
    },
    aero: {
      cat: 'Dossier 05 · Lighting & Aero',
      title: 'Boomerang LED & Shrouds',
      stat: 'Split LED Projector + Forward Air Ducts',
      body: 'Extended tank spoilers wrap forward past the fork line, channelling clean airflow over the radiator. Flanked by bright boomerang daytime running lights, the front silhouette stands out sharply even in daylight.',
      specs: [
        ['Headlamp', 'Full-LED Split Projector'],
        ['DRL Signature', 'Dual Boomerang LED Strips'],
        ['Shroud Colour', 'Atlantic Blue / Slate Grey'],
        ['Cooling', 'High-Efficiency Curved Radiator']
      ]
    },
    tank: {
      cat: 'Dossier 06 · Interface & Tank',
      title: 'Atlantic Blue Tank & 5" TFT',
      stat: '~15 L Capacity  |  5" Bonded Glass TFT',
      body: 'The sculpted tank crown balances highway range with slim knee recesses, looking forward to a crisp 5-inch bonded glass TFT dashboard controlled by illuminated 4-way switchgear.',
      specs: [
        ['Tank Capacity', '~15 Litres'],
        ['Cockpit Screen', '5" Anti-Glare Bonded TFT'],
        ['Modes', 'Street · Rain · Track'],
        ['Connectivity', 'Bluetooth Turn-by-Turn Ready']
      ]
    }
  };

  App.MODE_INFO = {
    street: { badge: 'STREET', abs: 'ABS: ROAD · MTC: ON', desc: 'Balanced throttle response with Road ABS and traction control calibrated for brisk daily rides and weekend highways.' },
    rain:   { badge: 'RAIN',   abs: 'ABS: ROAD · MTC: HIGH', desc: 'Softer initial torque map with heightened traction intervention for wet tarmac, gravel patches, and monsoon commuting.' },
    track:  { badge: 'TRACK',  abs: 'ABS: SUPERMOTO · LAUNCH', desc: 'Sharpest throttle delivery, aggressive shift-light warning band, and rear-wheel ABS disengagement ready for corner slides.' }
  };

  App.PRESETS = {
    city:   { name: 'City Commute',  fc: 2, fr: 2, rr: 2, rp: 3, msg: 'City Commute preset: softer compression absorbs potholes, expansion joints, and speed breakers without upsetting steering composure.' },
    canyon: { name: 'Canyon Carver', fc: 4, fr: 3, rr: 4, rp: 5, msg: 'Canyon Carver preset: firmer mid-stroke support holds the front steady on trail braking and controls rebound across fast sweepers.' },
    track:  { name: 'Track Attack',  fc: 5, fr: 5, rr: 5, rp: 8, msg: 'Track Attack preset: maximum hydraulic damping and elevated preload sharpen turn-in geometry and prevent bottoming on hard stops.' }
  };

  function interp(pts, x) {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      if (x <= x1) return y0 + (y1 - y0) * ((x - x0) / (x1 - x0));
    }
    return pts[pts.length - 1][1];
  }

  App.gen3Torque = (rpm) => interp([[2000,22],[3000,29],[4000,33.5],[5000,35.8],[6000,38.4],[6500,39],[7500,38.3],[8500,38.0],[9500,33.5],[10500,27]], rpm);
  App.gen2Torque = (rpm) => interp([[2000,19.5],[3000,25.5],[4000,29.5],[5000,32.5],[6000,35.2],[7000,37.0],[8000,35.8],[9000,34.0],[10000,29.5],[10500,25]], rpm);
  App.torqueToPs = (nm, rpm) => (nm * rpm) / 7023.5;
})();
