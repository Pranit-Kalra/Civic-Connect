import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AccessibilityProvider } from './context/AccessibilityContext.jsx';
import './styles/design-system.css';
import './index.css';

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <AccessibilityProvider>
            <App />
        </AccessibilityProvider>
    </BrowserRouter>
);

