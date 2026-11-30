'use strict';

/* ============================================================
   ResistorCalc — script.js
   Logika kode warna resistor 4, 5, dan 6 gelang.

   Alur kerja:
   1. Simpan data warna dan aturan tiap jenis gelang.
   2. Muat pilihan pengguna dari LocalStorage (jika ada).
   3. Bangun dropdown, hitung nilai, lalu perbarui tampilan.
   4. Setiap perubahan warna disimpan dan dihitung ulang.
   ============================================================ */

/* ---------- 1. Data warna resistor ---------- */
// digit       : nilai angka (null = tidak boleh dipakai sebagai digit)
// multiplier  : faktor pengali
// tolerance   : toleransi dalam persen (null = bukan warna toleransi)
// tcr         : koefisien suhu dalam ppm/°C (null = bukan warna TCR)
const COLORS = {
  black: {
    name: 'Hitam',
    hex: '#1B1B19',
    digit: 0,
    multiplier: 1,
    tolerance: null,
    tcr: null,
    border: 'rgba(0, 0, 0, 0.55)'
  },
  brown: {
    name: 'Cokelat',
    hex: '#7A4B2A',
    digit: 1,
    multiplier: 10,
    tolerance: 1,
    tcr: 100
  },
  red: {
    name: 'Merah',
    hex: '#C1473A',
    digit: 2,
    multiplier: 100,
    tolerance: 2,
    tcr: 50
  },
  orange: {
    name: 'Oranye',
    hex: '#E28A3B',
    digit: 3,
    multiplier: 1000,
    tolerance: null,
    tcr: 15
  },
  yellow: {
    name: 'Kuning',
    hex: '#E8C547',
    digit: 4,
    multiplier: 10000,
    tolerance: null,
    tcr: 25,
    border: 'rgba(122, 95, 20, 0.35)'
  },
  green: {
    name: 'Hijau',
    hex: '#4E8058',
    digit: 5,
    multiplier: 100000,
    tolerance: 0.5,
    tcr: 20
  },
  blue: {
    name: 'Biru',
    hex: '#3D6F9E',
    digit: 6,
    multiplier: 1000000,
    tolerance: 0.25,
    tcr: 10
  },
  violet: {
    name: 'Ungu',
    hex: '#7A5A9C',
    digit: 7,
    multiplier: 10000000,
    tolerance: 0.1,
    tcr: 5
  },
  grey: {
    name: 'Abu-abu',
    hex: '#93938C',
    digit: 8,
    multiplier: 100000000,
    tolerance: 0.05,
    tcr: 1
  },
  white: {
    name: 'Putih',
    hex: '#F7F4EC',
    digit: 9,
    multiplier: 1000000000,
    tolerance: null,
    tcr: null,
    border: 'rgba(0, 0, 0, 0.22)'
  },
  gold: {
    name: 'Emas',
    hex: '#C9A227',
    digit: null,
    multiplier: 0.1,
    tolerance: 5,
    tcr: null,
    metallic: true,
    border: 'rgba(139, 108, 16, 0.4)'
  },
  silver: {
    name: 'Perak',
    hex: '#B8BBB8',
    digit: null,
    multiplier: 0.01,
    tolerance: 10,
    tcr: null,
    metallic: true,
    border: 'rgba(90, 92, 90, 0.35)'
  }
};

// Urutan warna untuk dropdown dan tabel panduan
const COLOR_KEYS = Object.keys(COLORS);

// Menentukan warna mana yang boleh dipakai pada tiap fungsi gelang
const COLOR_FILTERS = {
  digit: (color) => color.digit !== null,
  multiplier: (color) => color.multiplier !== null,
  tolerance: (color) => color.tolerance !== null,
  temperature: (color) => color.tcr !== null
};

// Pilihan awal yang umum dipakai pada contoh resistor
const DEFAULT_SELECTIONS = {
  4: ['brown', 'black', 'red', 'gold'],
  5: ['brown', 'black', 'black', 'brown', 'brown'],
  6: ['brown', 'black', 'black', 'brown', 'brown', 'brown']
};

const STORAGE_KEY = 'resistorcalc:selections:v1';

/* ---------- 2. Utilitas umum ---------- */

/**
 * Membulatkan angka untuk menghindari galat floating point,
 * misalnya 0.30000000000000004 menjadi 0.3.
 */
function normalizeNumber(value) {
  if (!Number.isFinite(value)) return 0;
  return Number.parseFloat(value.toPrecision(12));
}

/** Membuat daftar warna yang valid untuk sebuah jenis gelang. */
function getColorKeys(type) {
  const filter = COLOR_FILTERS[type];
  if (!filter) return [];
  return COLOR_KEYS.filter((key) => filter(COLORS[key]));
}

/** Memeriksa apakah warna tertentu valid untuk jenis gelang tertentu. */
function isValidColorForType(colorKey, type) {
  return Boolean(COLORS[colorKey]) && getColorKeys(type).includes(colorKey);
}

/** Format angka dengan pemisah ribuan Indonesia. */
function formatInteger(value) {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0
  }).format(value);
}

/** Format angka desimal, maksimal sejumlah digit di belakang koma. */
function formatDecimal(value, maxDecimals = 4) {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxDecimals
  }).format(value);
}

/**
 * Format angka dengan jumlah digit signifikan terbatas.
 * Dipakai agar nilai seperti 1.234.567 Ω tetap ringkas dan mudah dibaca.
 */
function formatSignificant(value, significantDigits = 4) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';

  const absolute = Math.abs(value);
  const magnitude = Math.floor(Math.log10(absolute));
  const decimals = Math.max(0, Math.min(8, significantDigits - magnitude - 1));

  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  }).format(value);
}

/** Menentukan satuan yang paling sesuai: Ω, kΩ, atau MΩ. */
function getUnitInfo(value) {
  const absolute = Math.abs(value);

  if (absolute >= 1000000) {
    return { unit: 'MΩ', divisor: 1000000 };
  }

  if (absolute >= 1000) {
    return { unit: 'kΩ', divisor: 1000 };
  }

  return { unit: 'Ω', divisor: 1 };
}

/** Menampilkan nilai resistansi dengan satuan otomatis. */
function formatResistance(value) {
  const unitInfo = getUnitInfo(value);
  const scaled = value / unitInfo.divisor;

  return {
    text: `${formatSignificant(scaled)} ${unitInfo.unit}`,
    unit: unitInfo.unit,
    divisor: unitInfo.divisor
  };
}

/** Menampilkan nilai menggunakan satuan yang sama dengan nilai utama. */
function formatResistanceInUnit(value, unitInfo) {
  return `${formatSignificant(value / unitInfo.divisor)} ${unitInfo.unit}`;
}

/** Menampilkan nilai lengkap dalam Ohm untuk keterangan tambahan. */
function formatOhm(value) {
  const rounded = normalizeNumber(value);
  return `${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 6
  }).format(rounded)} Ω`;
}

/** Format toleransi, misalnya 5 menjadi ±5%. */
function formatTolerance(value) {
  return `±${formatDecimal(value, 3)}%`;
}

/** Format pengali untuk label dropdown dan langkah perhitungan. */
function formatMultiplier(value) {
  if (value < 1) {
    return `×${formatDecimal(value, 2)}`;
  }

  return `×${formatInteger(value)}`;
}

/** Membuat salinan mandiri untuk pilihan awal. */
function cloneDefaults() {
  return {
    4: [...DEFAULT_SELECTIONS[4]],
    5: [...DEFAULT_SELECTIONS[5]],
    6: [...DEFAULT_SELECTIONS[6]]
  };
}

/* ---------- 3. Konfigurasi gelang ---------- */

/**
 * Menghasilkan definisi gelang sesuai jumlah gelang.
 * Resistor 4 gelang: 2 digit, pengali, toleransi.
 * Resistor 5 gelang: 3 digit, pengali, toleransi.
 * Resistor 6 gelang: sama seperti 5 gelang + TCR.
 */
function getBandDefinitions(count) {
  const digitCount = count === 4 ? 2 : 3;
  const definitions = [];

  for (let index = 0; index < digitCount; index += 1) {
    definitions.push({
      type: 'digit',
      label: `Gelang ${index + 1}`,
      role: `Digit ${index + 1}`,
      shortRole: `digit ke-${index + 1}`
    });
  }

  definitions.push({
    type: 'multiplier',
    label: `Gelang ${digitCount + 1}`,
    role: 'Pengali',
    shortRole: 'pengali'
  });

  definitions.push({
    type: 'tolerance',
    label: `Gelang ${digitCount + 2}`,
    role: 'Toleransi',
    shortRole: 'toleransi'
  });

  if (count === 6) {
    definitions.push({
      type: 'temperature',
      label: 'Gelang 6',
      role: 'Koefisien suhu',
      shortRole: 'koefisien suhu'
    });
  }

  return definitions;
}

/* ---------- 4. State dan LocalStorage ---------- */

/**
 * Memuat state tersimpan. Setiap nilai divalidasi ulang agar data lama
 * atau data yang rusak tidak dapat membuat kalkulator error.
 */
function loadState() {
  const fallback = {
    count: 4,
    selections: cloneDefaults()
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const saved = JSON.parse(raw);
    const count = [4, 5, 6].includes(saved.count) ? saved.count : 4;
    const selections = cloneDefaults();

    [4, 5, 6].forEach((bandCount) => {
      const definitions = getBandDefinitions(bandCount);
      const savedBands = saved.selections?.[bandCount];
      const defaults = DEFAULT_SELECTIONS[bandCount];

      selections[bandCount] = definitions.map((definition, index) => {
        const candidate = Array.isArray(savedBands) ? savedBands[index] : null;
        return isValidColorForType(candidate, definition.type)
          ? candidate
          : defaults[index];
      });
    });

    return { count, selections };
  } catch (error) {
    // LocalStorage bisa diblokir oleh mode privat browser.
    console.warn('ResistorCalc: pilihan tersimpan tidak dapat dimuat.', error);
    return fallback;
  }
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // Website tetap berfungsi meskipun penyimpanan tidak tersedia.
    console.warn('ResistorCalc: pilihan tidak dapat disimpan.', error);
  }
}

let state = loadState();

/* ---------- 5. Referensi elemen HTML ---------- */
const dom = {
  bandSwitcher: document.getElementById('bandSwitcher'),
  bandSummaryLabel: document.getElementById('bandSummaryLabel'),
  bandControls: document.getElementById('bandControls'),
  validityBadge: document.getElementById('validityBadge'),
  validityIcon: document.getElementById('validityIcon'),
  validityLabel: document.getElementById('validityLabel'),
  menuToggle: document.getElementById('menuToggle'),
  mobileNav: document.getElementById('mobileNav'),
  previewSubtitle: document.getElementById('previewSubtitle'),
  previewBadge: document.getElementById('previewBadge'),
  resistorPreview: document.getElementById('resistorPreview'),
  bandLegend: document.getElementById('bandLegend'),
  resistanceValue: document.getElementById('resistanceValue'),
  resistanceExact: document.getElementById('resistanceExact'),
  toleranceValue: document.getElementById('toleranceValue'),
  minValue: document.getElementById('minValue'),
  maxValue: document.getElementById('maxValue'),
  tcrCard: document.getElementById('tcrCard'),
  tcrValue: document.getElementById('tcrValue'),
  copyButton: document.getElementById('copyButton'),
  copyLabel: document.getElementById('copyLabel'),
  resetButton: document.getElementById('resetButton'),
  calculationSteps: document.getElementById('calculationSteps'),
  colorGuideBody: document.getElementById('colorGuideBody'),
  toast: document.getElementById('toast')
};

let lastResult = null;
let toastTimer = null;
let copyTimer = null;

/* ---------- 6. Perhitungan resistor ---------- */

/**
 * Menghitung nilai resistor dari definisi gelang dan pilihan warna.
 * Resistor 4 gelang memakai 2 digit, sedangkan 5/6 gelang memakai 3 digit.
 */
function calculateResult(definitions, values) {
  const entries = definitions.map((definition, index) => ({
    definition,
    colorKey: values[index],
    color: COLORS[values[index]]
  }));

  const digitEntries = entries.filter((entry) => entry.definition.type === 'digit');
  const digitString = digitEntries.map((entry) => String(entry.color.digit)).join('');
  const significantDigits = Number.parseInt(digitString, 10) || 0;

  const multiplierEntry = entries.find((entry) => entry.definition.type === 'multiplier');
  const toleranceEntry = entries.find((entry) => entry.definition.type === 'tolerance');
  const temperatureEntry = entries.find((entry) => entry.definition.type === 'temperature');

  const multiplier = multiplierEntry.color.multiplier;
  const tolerance = toleranceEntry.color.tolerance;
  const tcr = temperatureEntry ? temperatureEntry.color.tcr : null;

  const value = normalizeNumber(significantDigits * multiplier);
  const minimum = normalizeNumber(value * (1 - tolerance / 100));
  const maximum = normalizeNumber(value * (1 + tolerance / 100));

  return {
    digitEntries,
    digitString,
    significantDigits,
    multiplier,
    multiplierColor: multiplierEntry.color,
    tolerance,
    toleranceColor: toleranceEntry.color,
    tcr,
    temperatureColor: temperatureEntry ? temperatureEntry.color : null,
    value,
    minimum,
    maximum
  };
}

/* ---------- 7. Pembuatan markup ---------- */

/** Label opsi dropdown disesuaikan dengan fungsi gelang. */
function formatOptionLabel(colorKey, type) {
  const color = COLORS[colorKey];

  switch (type) {
    case 'digit':
      return `${color.name} — ${color.digit}`;
    case 'multiplier':
      return `${color.name} — ${formatMultiplier(color.multiplier)}`;
    case 'tolerance':
      return `${color.name} — ${formatTolerance(color.tolerance)}`;
    case 'temperature':
      return `${color.name} — ${formatInteger(color.tcr)} ppm/°C`;
    default:
      return color.name;
  }
}

/** Menulis atribut CSS untuk pratinjau warna. */
function swatchStyle(color) {
  return `--swatch: ${color.hex}; --swatch-border: ${color.border || 'rgba(0, 0, 0, 0.14)'};`;
}

/** Membuat kontrol dropdown untuk semua gelang. */
function renderControls(definitions, values) {
  dom.bandControls.innerHTML = definitions.map((definition, index) => {
    const color = COLORS[values[index]];
    const options = getColorKeys(definition.type)
      .map((colorKey) => {
        const selected = colorKey === values[index] ? ' selected' : '';
        return `<option value="${colorKey}"${selected}>${formatOptionLabel(colorKey, definition.type)}</option>`;
      })
      .join('');

    return `
      <div class="band-field" data-band-field="${index}">
        <div class="band-field-head">
          <span class="band-index" aria-hidden="true">${index + 1}</span>
          <div class="band-label-group">
            <label class="band-label" for="band-${index}">${definition.label}</label>
            <span class="band-role">${definition.role}</span>
          </div>
        </div>
        <div class="select-wrap">
          <span
            class="color-swatch${color.metallic ? ' is-metallic' : ''}"
            style="${swatchStyle(color)}"
            aria-hidden="true"
          ></span>
          <select
            class="band-select"
            id="band-${index}"
            data-band-index="${index}"
            aria-label="Warna ${definition.label}, ${definition.role}"
          >${options}</select>
          <svg class="select-chevron" aria-hidden="true"><use href="#icon-chevron"></use></svg>
        </div>
      </div>
    `;
  }).join('');
}

/** Menyelaraskan dropdown dan swatch dengan state tanpa membangun ulang kontrol. */
function syncControls(values) {
  const selects = dom.bandControls.querySelectorAll('.band-select');

  selects.forEach((select, index) => {
    const color = COLORS[values[index]];
    if (!color) return;

    select.value = values[index];

    const swatch = select.closest('.select-wrap')?.querySelector('.color-swatch');
    if (!swatch) return;

    swatch.style.cssText = swatchStyle(color);
    swatch.classList.toggle('is-metallic', Boolean(color.metallic));
  });
}

/** Membuat ilustrasi resistor dalam bentuk SVG. */
function renderResistor(definitions, values) {
  const body = { x: 128, y: 58, width: 304, height: 92, radius: 28 };
  const leadY = body.y + body.height / 2;
  const positionsByCount = {
    4: [0.16, 0.28, 0.40, 0.79],
    5: [0.13, 0.235, 0.34, 0.445, 0.79],
    6: [0.12, 0.21, 0.30, 0.39, 0.735, 0.835]
  };
  const positions = positionsByCount[values.length] || positionsByCount[4];
  const bandWidth = values.length === 6 ? 16 : 19;
  const bandY = body.y + 3;
  const bandHeight = body.height - 6;

  const bands = values.map((colorKey, index) => {
    const color = COLORS[colorKey];
    const centerX = body.x + positions[index] * body.width;
    const x = centerX - bandWidth / 2;
    const fill = color.metallic ? `url(#rc-band-${colorKey})` : color.hex;
    const stroke = color.border || 'rgba(0, 0, 0, 0.12)';

    return `<rect
      class="band-shape"
      x="${x.toFixed(2)}"
      y="${bandY}"
      width="${bandWidth}"
      height="${bandHeight}"
      rx="3"
      fill="${fill}"
      stroke="${stroke}"
      stroke-width="0.9"
    />`;
  }).join('');

  const description = definitions
    .map((definition, index) => `${definition.label} ${COLORS[values[index]].name}`)
    .join(', ');

  dom.resistorPreview.innerHTML = `
    <svg viewBox="0 0 560 205" role="img" aria-labelledby="resistorSvgTitle resistorSvgDesc">
      <title id="resistorSvgTitle">Ilustrasi resistor ${values.length} gelang</title>
      <desc id="resistorSvgDesc">${description}.</desc>
      <defs>
        <linearGradient id="rc-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#F5EEE1" />
          <stop offset="0.5" stop-color="#E9DECB" />
          <stop offset="1" stop-color="#D9CAB2" />
        </linearGradient>
        <linearGradient id="rc-lead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#D0D1CB" />
          <stop offset="0.45" stop-color="#969A93" />
          <stop offset="1" stop-color="#C1C3BC" />
        </linearGradient>
        <linearGradient id="rc-band-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#EAD980" />
          <stop offset="0.48" stop-color="#C9A227" />
          <stop offset="1" stop-color="#A17E13" />
        </linearGradient>
        <linearGradient id="rc-band-silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#E4E6E3" />
          <stop offset="0.5" stop-color="#B8BBB8" />
          <stop offset="1" stop-color="#8E928E" />
        </linearGradient>
      </defs>

      <ellipse cx="280" cy="171" rx="168" ry="12" fill="#CFC7B8" opacity="0.38" />
      <path d="M28 ${leadY} H128 M432 ${leadY} H532" stroke="url(#rc-lead)" stroke-width="7" stroke-linecap="round" />
      <rect x="${body.x}" y="${body.y}" width="${body.width}" height="${body.height}" rx="${body.radius}"
        fill="url(#rc-body)" stroke="#CBBFA9" stroke-width="1.4" />
      <path d="M151 ${body.y + 13} C 213 ${body.y + 5}, 347 ${body.y + 5}, 409 ${body.y + 13}"
        fill="none" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round" opacity="0.62" />
      ${bands}
    </svg>
  `;
}

/** Menampilkan legenda warna di bawah ilustrasi. */
function renderLegend(definitions, values) {
  dom.bandLegend.innerHTML = definitions.map((definition, index) => {
    const color = COLORS[values[index]];
    return `
      <li title="${definition.label}: ${definition.role}">
        <span class="legend-dot${color.metallic ? ' is-metallic' : ''}"
          style="--dot: ${color.hex}; border-color: ${color.border || 'rgba(0, 0, 0, 0.14)'};"
          aria-hidden="true"></span>
        <span>${color.name}</span>
        <span class="sr-only">, ${definition.role}</span>
      </li>
    `;
  }).join('');
}

/** Menampilkan seluruh hasil numerik. */
function renderResult(result) {
  const mainValue = formatResistance(result.value);

  dom.resistanceValue.textContent = mainValue.text;
  dom.resistanceExact.textContent = `= ${formatOhm(result.value)}`;
  dom.toleranceValue.textContent = formatTolerance(result.tolerance);
  dom.minValue.textContent = formatResistanceInUnit(result.minimum, mainValue);
  dom.maxValue.textContent = formatResistanceInUnit(result.maximum, mainValue);

  dom.minValue.title = formatOhm(result.minimum);
  dom.maxValue.title = formatOhm(result.maximum);

  if (result.tcr !== null) {
    dom.tcrCard.hidden = false;
    dom.tcrValue.textContent = `${formatInteger(result.tcr)} ppm/°C`;
  } else {
    dom.tcrCard.hidden = true;
    dom.tcrValue.textContent = '—';
  }
}

/** Membuat chip warna yang dipakai di langkah perhitungan. */
function colorChip(color) {
  return `<span class="step-chip${color.metallic ? ' is-metallic' : ''}" style="--chip: ${color.hex}">${color.name}</span>`;
}

/** Menampilkan langkah perhitungan secara berurutan. */
function renderSteps(result, definitions) {
  const mainValue = formatResistance(result.value);
  const exactValue = formatOhm(result.value);
  const multiplierText = formatInteger(result.multiplier) === String(result.multiplier)
    ? formatInteger(result.multiplier)
    : formatDecimal(result.multiplier, 2);
  const equivalent = exactValue === mainValue.text
    ? exactValue
    : `${exactValue} = ${mainValue.text}`;

  const digitDetails = result.digitEntries.map((entry, index) => {
    const separator = index === result.digitEntries.length - 1 ? '' : ', ';
    return `${colorChip(entry.color)} = <strong>${entry.color.digit}</strong>${separator}`;
  }).join('');

  const steps = [];

  steps.push({
    title: 'Baca digit signifikan',
    detail: `${digitDetails} ${result.digitEntries.length === 2 ? 'Dua' : 'Tiga'} digit ini membentuk angka <strong>${result.digitString}</strong>.`
  });

  steps.push({
    title: 'Terapkan faktor pengali',
    detail: `${colorChip(result.multiplierColor)} berarti <strong>${formatMultiplier(result.multiplier)}</strong>. Kalikan angka signifikan dengan faktor ini.`
  });

  steps.push({
    title: 'Hitung nilai resistansi',
    detail: `<strong>${result.digitString} × ${multiplierText} = ${equivalent}</strong>`
  });

  steps.push({
    title: 'Terapkan toleransi',
    detail: `${colorChip(result.toleranceColor)} memberikan toleransi <strong>${formatTolerance(result.tolerance)}</strong> terhadap nilai nominal.`
  });

  if (result.tcr !== null) {
    steps.push({
      title: 'Baca koefisien suhu',
      detail: `${colorChip(result.temperatureColor)} menunjukkan <strong>${formatInteger(result.tcr)} ppm/°C</strong>. Nilai ini menjelaskan perubahan resistansi terhadap suhu.`
    });
  }

  steps.push({
    title: 'Hitung rentang resistansi',
    detail: `Nilai minimum <strong>${formatResistanceInUnit(result.minimum, mainValue)}</strong> hingga maksimum <strong>${formatResistanceInUnit(result.maximum, mainValue)}</strong>.`,
    isResult: true
  });

  dom.calculationSteps.innerHTML = steps.map((step, index) => `
    <li class="step-item${step.isResult ? ' step-item--result' : ''}">
      <span class="step-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
      <div class="step-content">
        <p class="step-title">${step.title}</p>
        <p class="step-detail">${step.detail}</p>
      </div>
    </li>
  `).join('');
}

/** Mengisi tabel panduan warna dari sumber data yang sama. */
function renderGuide() {
  dom.colorGuideBody.innerHTML = COLOR_KEYS.map((colorKey) => {
    const color = COLORS[colorKey];
    const digit = color.digit === null ? '—' : color.digit;
    const tolerance = color.tolerance === null ? '—' : formatTolerance(color.tolerance);
    const tcr = color.tcr === null ? '—' : `${formatInteger(color.tcr)} ppm/°C`;
    const muted = (value) => (value === '—' ? ' table-value--muted' : '');

    return `
      <tr>
        <td>
          <span class="color-name">
            <span class="table-swatch${color.metallic ? ' is-metallic' : ''}"
              style="--swatch: ${color.hex}; --swatch-border: ${color.border || 'rgba(0, 0, 0, 0.14)'};"
              aria-hidden="true"></span>
            ${color.name}
          </span>
        </td>
        <td class="table-value${muted(digit)}">${digit}</td>
        <td class="table-value">${formatMultiplier(color.multiplier)}</td>
        <td class="table-value${muted(tolerance)}">${tolerance}</td>
        <td class="tcr-value${muted(tcr)}">${tcr}</td>
      </tr>
    `;
  }).join('');
}

/* ---------- 8. Orkestrasi tampilan ---------- */

/**
 * Memperbarui seluruh bagian website.
 * rebuildControls = true dipakai saat jumlah gelang berubah.
 */
function renderApp({ rebuildControls = false } = {}) {
  const definitions = getBandDefinitions(state.count);
  const values = state.selections[state.count];

  if (rebuildControls || dom.bandControls.childElementCount === 0) {
    renderControls(definitions, values);
  } else {
    syncControls(values);
  }

  // Status tombol jumlah gelang
  dom.bandSwitcher.querySelectorAll('button[data-count]').forEach((button) => {
    const isActive = Number(button.dataset.count) === state.count;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  const significantCount = state.count === 4 ? 2 : 3;
  dom.bandSummaryLabel.textContent = `${state.count} gelang · ${significantCount} digit signifikan`;
  dom.previewBadge.textContent = `${state.count} gelang`;
  dom.previewSubtitle.textContent = state.count === 6
    ? 'Termasuk gelang koefisien suhu'
    : 'Warna berubah mengikuti pilihanmu';

  // Validasi menyeluruh sebelum menghitung
  const isValid = definitions.every((definition, index) => (
    isValidColorForType(values[index], definition.type)
  ));

  dom.validityBadge.classList.toggle('is-invalid', !isValid);
  if (dom.validityLabel) dom.validityLabel.textContent = isValid ? 'Valid' : 'Tidak valid';
  if (dom.validityIcon) dom.validityIcon.setAttribute('href', isValid ? '#icon-check' : '#icon-info');

  const result = isValid
    ? calculateResult(definitions, values)
    : null;

  lastResult = result;

  if (result) {
    renderResistor(definitions, values);
    renderLegend(definitions, values);
    renderResult(result);
    renderSteps(result, definitions);
    resetCopyFeedback();
    saveState();
  } else {
    dom.resistanceValue.textContent = '—';
    dom.resistanceExact.textContent = 'Periksa pilihan warna gelang.';
    dom.toleranceValue.textContent = '—';
    dom.minValue.textContent = '—';
    dom.maxValue.textContent = '—';
    dom.tcrValue.textContent = '—';
    dom.tcrCard.hidden = true;
    dom.resistorPreview.textContent = 'Kombinasi warna tidak valid. Periksa kembali pilihan gelang.';
    dom.bandLegend.replaceChildren();
    dom.calculationSteps.textContent = 'Perhitungan tidak dapat ditampilkan sebelum semua warna gelang valid.';
    resetCopyFeedback();
  }
}

/** Menampilkan notifikasi kecil di kanan bawah. */
function showToast(message, isError = false) {
  if (!dom.toast) return;

  window.clearTimeout(toastTimer);
  dom.toast.textContent = message;
  dom.toast.classList.toggle('is-error', isError);
  dom.toast.classList.add('is-visible');

  toastTimer = window.setTimeout(() => {
    dom.toast.classList.remove('is-visible');
  }, 2800);
}

/** Mengembalikan label tombol salin setelah beberapa saat. */
function resetCopyFeedback() {
  window.clearTimeout(copyTimer);
  dom.copyButton.classList.remove('is-copied');
  dom.copyLabel.textContent = 'Salin hasil';
}

/** Menyusun teks ringkas untuk fitur salin. */
function buildCopyText(result) {
  const mainValue = formatResistance(result.value);
  const definitions = getBandDefinitions(state.count);
  const bandNames = definitions
    .map((definition, index) => `${definition.role}: ${COLORS[state.selections[state.count][index]].name}`)
    .join('\n');

  const lines = [
    'ResistorCalc — Hasil Perhitungan',
    `Jumlah gelang: ${state.count}`,
    `Nilai resistansi: ${mainValue.text} (${formatOhm(result.value)})`,
    `Toleransi: ${formatTolerance(result.tolerance)}`,
    `Rentang: ${formatResistanceInUnit(result.minimum, mainValue)} – ${formatResistanceInUnit(result.maximum, mainValue)}`
  ];

  if (result.tcr !== null) {
    lines.push(`Koefisien suhu: ${formatInteger(result.tcr)} ppm/°C`);
  }

  lines.push('', 'Kode warna:', bandNames);

  return lines.join('\n');
}

/** Menyalin teks dengan Clipboard API, lalu fallback untuk browser lama. */
async function copyResult() {
  if (!lastResult) return;

  const text = buildCopyText(lastResult);

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      fallbackCopy(text);
    }

    dom.copyLabel.textContent = 'Tersalin!';
    dom.copyButton.classList.add('is-copied');
    showToast('Hasil perhitungan berhasil disalin.');

    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(resetCopyFeedback, 2200);
  } catch (error) {
    console.error('ResistorCalc: gagal menyalin hasil.', error);
    showToast('Gagal menyalin otomatis. Silakan salin manual dari hasil di layar.', true);
  }
}

/** Fallback penyalinan untuk browser atau konteks tanpa Clipboard API. */
function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-1000px';
  textarea.style.left = '-1000px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);

  if (!copied) {
    throw new Error('Perintah copy tidak didukung browser.');
  }
}

/* ---------- 9. Event interaksi ---------- */

function bindEvents() {
  // Navigasi smartphone
  const closeMobileNav = () => {
    if (!dom.menuToggle || !dom.mobileNav) return;
    dom.mobileNav.hidden = true;
    dom.menuToggle.classList.remove('is-active');
    dom.menuToggle.setAttribute('aria-expanded', 'false');
    dom.menuToggle.setAttribute('aria-label', 'Buka menu navigasi');
  };

  if (dom.menuToggle && dom.mobileNav) {
    dom.menuToggle.addEventListener('click', () => {
      const shouldOpen = dom.mobileNav.hidden;
      dom.mobileNav.hidden = !shouldOpen;
      dom.menuToggle.classList.toggle('is-active', shouldOpen);
      dom.menuToggle.setAttribute('aria-expanded', String(shouldOpen));
      dom.menuToggle.setAttribute('aria-label', shouldOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });

    dom.mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMobileNav();
    });

    document.addEventListener('click', (event) => {
      if (!dom.mobileNav.hidden && !event.target.closest('.site-header')) closeMobileNav();
    });

    const desktopQuery = window.matchMedia('(min-width: 761px)');
    const handleDesktopResize = (event) => {
      if (event.matches) closeMobileNav();
    };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', handleDesktopResize);
    else desktopQuery.addListener(handleDesktopResize);
  }

  // Ganti jumlah gelang
  dom.bandSwitcher.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-count]');
    if (!button) return;

    const count = Number(button.dataset.count);
    if (![4, 5, 6].includes(count) || count === state.count) return;

    state.count = count;
    renderApp({ rebuildControls: true });
    saveState();
  });

  // Ganti warna salah satu gelang
  dom.bandControls.addEventListener('change', (event) => {
    const select = event.target.closest('.band-select');
    if (!select) return;

    const index = Number(select.dataset.bandIndex);
    const definitions = getBandDefinitions(state.count);
    const definition = definitions[index];

    if (!definition) return;

    // Lapisan keamanan tambahan: tolak warna yang tidak sesuai fungsi gelang.
    if (!isValidColorForType(select.value, definition.type)) {
      showToast(`Warna tersebut tidak valid untuk ${definition.role.toLowerCase()}.`, true);
      syncControls(state.selections[state.count]);
      return;
    }

    state.selections[state.count][index] = select.value;
    renderApp();
  });

  // Salin hasil perhitungan
  dom.copyButton.addEventListener('click', copyResult);

  // Kembalikan pilihan awal untuk jumlah gelang yang aktif
  dom.resetButton.addEventListener('click', () => {
    state.selections[state.count] = [...DEFAULT_SELECTIONS[state.count]];
    renderApp();
    showToast(`Pilihan ${state.count} gelang dikembalikan ke contoh awal.`);
  });
}

/* ---------- 10. Inisialisasi ---------- */

function init() {
  if (!dom.bandControls || !dom.bandSwitcher || !dom.colorGuideBody) {
    console.error('ResistorCalc: elemen utama tidak ditemukan. Periksa index.html.');
    return;
  }

  renderGuide();
  bindEvents();
  renderApp({ rebuildControls: true });
}

// Script memakai defer, tetapi pengecekan ini membuat inisialisasi tetap aman.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
