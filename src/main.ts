import './styles/main.css';

const app = document.getElementById('app');

if (app === null) {
  throw new Error('Root element #app not found');
}

app.textContent = 'Async Race – loading...';
