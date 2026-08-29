import { getState, setState } from '../../state/appState.js';
import { createCar, updateCar } from '../../api/garage.js';
import { generateRandomCars } from '../../utils/carGenerator.js';
import { GENERATE_COUNT } from '../../utils/constants.js';

interface GarageControlsCallbacks {
  onRefresh: () => Promise<void>;
  onStartRace: () => void;
  onResetRace: () => void;
}

function buildInput(placeholder: string, value: string): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = placeholder;
  input.value = value;
  input.className = 'input';
  return input;
}

function buildColorPicker(value: string): HTMLInputElement {
  const picker = document.createElement('input');
  picker.type = 'color';
  picker.value = value;
  picker.className = 'color-picker';
  return picker;
}

function buildCreateForm(onRefresh: () => Promise<void>): HTMLElement {
  const form = document.createElement('div');
  form.className = 'controls-form';
  const { createName, createColor } = getState();
  const nameInput = buildInput('Car name', createName);
  const colorPicker = buildColorPicker(createColor);
  const btn = document.createElement('button');
  btn.textContent = 'Create';
  btn.className = 'btn btn--primary';
  nameInput.addEventListener('input', () => setState({ createName: nameInput.value }));
  colorPicker.addEventListener('input', () => setState({ createColor: colorPicker.value }));
  btn.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    if (name === '') return;
    await createCar({ name, color: colorPicker.value });
    setState({ createName: '', createColor: '#000000' });
    nameInput.value = '';
    colorPicker.value = '#000000';
    await onRefresh();
  });
  form.append(nameInput, colorPicker, btn);
  return form;
}

function buildUpdateForm(onRefresh: () => Promise<void>): HTMLElement {
  const form = document.createElement('div');
  form.className = 'controls-form';
  const { updateName, updateColor, updateId } = getState();
  const nameInput = buildInput('Car name', updateName);
  const colorPicker = buildColorPicker(updateColor);
  const btn = document.createElement('button');
  btn.textContent = 'Update';
  btn.className = 'btn btn--primary';
  btn.disabled = updateId === null;
  btn.dataset['updateBtn'] = 'true';

  nameInput.addEventListener('input', () => setState({ updateName: nameInput.value }));
  colorPicker.addEventListener('input', () => setState({ updateColor: colorPicker.value }));

  form.addEventListener('select-car', () => {
    const { updateName: name, updateColor: color, updateId: id } = getState();
    nameInput.value = name;
    colorPicker.value = color;
    btn.disabled = id === null;
  });

  btn.addEventListener('click', async () => {
    const { updateId: id, updateName: name, updateColor: color } = getState();
    if (id === null || name.trim() === '') return;
    await updateCar(id, { name: name.trim(), color });
    setState({ updateId: null, updateName: '', updateColor: '#000000' });
    nameInput.value = '';
    colorPicker.value = '#000000';
    btn.disabled = true;
    await onRefresh();
  });

  form.append(nameInput, colorPicker, btn);
  return form;
}

function buildRaceButtons(onStartRace: () => void, onResetRace: () => void): HTMLDivElement {
  const raceRow = document.createElement('div');
  raceRow.className = 'race-controls';

  const startRaceBtn = document.createElement('button');
  startRaceBtn.textContent = 'Start Race';
  startRaceBtn.className = 'btn btn--race';
  startRaceBtn.id = 'btn-start-race';
  startRaceBtn.addEventListener('click', onStartRace);

  const resetRaceBtn = document.createElement('button');
  resetRaceBtn.textContent = 'Reset Race';
  resetRaceBtn.className = 'btn btn--race';
  resetRaceBtn.id = 'btn-reset-race';
  resetRaceBtn.disabled = true;
  resetRaceBtn.addEventListener('click', onResetRace);

  raceRow.append(startRaceBtn, resetRaceBtn);
  return raceRow;
}

function buildGenerateButton(onRefresh: () => Promise<void>): HTMLButtonElement {
  const generateBtn = document.createElement('button');
  generateBtn.textContent = `Generate ${GENERATE_COUNT} Cars`;
  generateBtn.className = 'btn btn--secondary';
  generateBtn.addEventListener('click', async () => {
    generateBtn.disabled = true;
    const cars = generateRandomCars();
    await Promise.all(cars.map((car) => createCar(car)));
    generateBtn.disabled = false;
    await onRefresh();
  });
  return generateBtn;
}

export function renderGarageControls(
  container: HTMLElement,
  callbacks: GarageControlsCallbacks,
): void {
  const { onRefresh, onStartRace, onResetRace } = callbacks;
  const wrapper = document.createElement('div');
  wrapper.className = 'garage-controls';
  wrapper.id = 'garage-controls';

  wrapper.append(buildCreateForm(onRefresh));
  wrapper.append(buildUpdateForm(onRefresh));
  const raceRow = buildRaceButtons(onStartRace, onResetRace);
  raceRow.append(buildGenerateButton(onRefresh));
  wrapper.append(raceRow);
  container.append(wrapper);
}

export function notifySelectCar(): void {
  const form = document.querySelector<HTMLElement>('#garage-controls .controls-form:nth-child(2)');
  form?.dispatchEvent(new Event('select-car'));
}
