// DOM Elements
const temperatureInput = document.getElementById('temperature-input');
const fromUnitSelect = document.getElementById('from-unit');
const toUnitSelect = document.getElementById('to-unit');
const convertBtn = document.getElementById('convert-btn');
const resetBtn = document.getElementById('reset-btn');
const swapBtn = document.getElementById('swap-btn');
const resultContainer = document.getElementById('result-container');
const resultValue = document.getElementById('result-value');
const formulaText = document.getElementById('formula-text');
const errorMessage = document.getElementById('error-message');

// Event Listeners
convertBtn.addEventListener('click', convert);
resetBtn.addEventListener('click', reset);
swapBtn.addEventListener('click', swapUnits);
temperatureInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        convert();
    }
});

// Temperature Conversion Formulas
const conversions = {
    'C-F': (val) => (val * 9/5) + 32,
    'C-K': (val) => val + 273.15,
    'F-C': (val) => (val - 32) * 5/9,
    'F-K': (val) => (val - 32) * 5/9 + 273.15,
    'K-C': (val) => val - 273.15,
    'K-F': (val) => (val - 273.15) * 9/5 + 32,
};

// Conversion Formulas for Display
const formulas = {
    'C-F': '°F = (°C × 9/5) + 32',
    'C-K': 'K = °C + 273.15',
    'F-C': '°C = (°F - 32) × 5/9',
    'F-K': 'K = (°F - 32) × 5/9 + 273.15',
    'K-C': '°C = K - 273.15',
    'K-F': '°F = (K - 273.15) × 9/5 + 32',
};

// Unit Display Names
const unitNames = {
    'C': '°C',
    'F': '°F',
    'K': 'K'
};

/**
 * Validates the temperature input
 * @returns {object} {isValid: boolean, error: string}
 */
function validateInput() {
    const value = temperatureInput.value.trim();

    // Check if empty
    if (value === '') {
        return { isValid: false, error: 'Please enter a temperature value' };
    }

    // Check if it's a valid number
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
        return { isValid: false, error: 'Please enter a valid number' };
    }

    // Check Kelvin constraint (must be >= 0)
    if (fromUnitSelect.value === 'K' && numValue < 0) {
        return { isValid: false, error: 'Kelvin cannot be negative' };
    }

    // Check Celsius constraint (must be >= -273.15)
    if (fromUnitSelect.value === 'C' && numValue < -273.15) {
        return { isValid: false, error: 'Celsius cannot be below -273.15°C (absolute zero)' };
    }

    // Check Fahrenheit constraint (must be >= -459.67)
    if (fromUnitSelect.value === 'F' && numValue < -459.67) {
        return { isValid: false, error: 'Fahrenheit cannot be below -459.67°F (absolute zero)' };
    }

    return { isValid: true, error: '' };
}

/**
 * Clears error message
 */
function clearError() {
    errorMessage.textContent = '';
}

/**
 * Displays error message
 * @param {string} message
 */
function displayError(message) {
    errorMessage.textContent = message;
}

/**
 * Converts temperature from one unit to another
 */
function convert() {
    clearError();

    // Validate input
    const validation = validateInput();
    if (!validation.isValid) {
        displayError(validation.error);
        resultContainer.classList.add('hidden');
        return;
    }

    const inputValue = parseFloat(temperatureInput.value);
    const fromUnit = fromUnitSelect.value;
    const toUnit = toUnitSelect.value;

    // If same unit, just display the value
    if (fromUnit === toUnit) {
        const result = inputValue.toFixed(2);
        displayResult(result, fromUnit, toUnit, inputValue);
        return;
    }

    // Get conversion function
    const conversionKey = `${fromUnit}-${toUnit}`;
    const conversionFunc = conversions[conversionKey];

    if (!conversionFunc) {
        displayError('Invalid conversion');
        resultContainer.classList.add('hidden');
        return;
    }

    // Perform conversion
    try {
        const result = conversionFunc(inputValue);
        const roundedResult = result.toFixed(2);
        displayResult(roundedResult, fromUnit, toUnit, inputValue);
    } catch (error) {
        displayError('Conversion failed');
        resultContainer.classList.add('hidden');
    }
}

/**
 * Displays the result
 * @param {string} result - The converted value
 * @param {string} fromUnit - The source unit
 * @param {string} toUnit - The target unit
 * @param {number} inputValue - The original input value
 */
function displayResult(result, fromUnit, toUnit, inputValue) {
    // Format result value
    const formattedResult = `${result} ${unitNames[toUnit]}`;
    resultValue.textContent = formattedResult;

    // Get and display formula
    const conversionKey = fromUnit === toUnit ? null : `${fromUnit}-${toUnit}`;
    const formula = conversionKey ? formulas[conversionKey] : `${inputValue} ${unitNames[fromUnit]} = ${result} ${unitNames[toUnit]}`;
    
    formulaText.textContent = `Formula: ${formula}`;

    // Show result container with animation
    resultContainer.classList.remove('hidden');
    resultContainer.style.animation = 'none';
    setTimeout(() => {
        resultContainer.style.animation = 'slideIn 0.3s ease';
    }, 10);
}

/**
 * Resets the converter to initial state
 */
function reset() {
    temperatureInput.value = '';
    fromUnitSelect.value = 'C';
    toUnitSelect.value = 'F';
    resultContainer.classList.add('hidden');
    clearError();
    temperatureInput.focus();
}

/**
 * Swaps the from and to units
 */
function swapUnits() {
    const temp = fromUnitSelect.value;
    fromUnitSelect.value = toUnitSelect.value;
    toUnitSelect.value = temp;

    // If there's a result, reconvert with swapped units
    if (temperatureInput.value && !resultContainer.classList.contains('hidden')) {
        convert();
    }
}

// Animation for result container
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
