import React from 'react';
import './App.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import ArtTable from './components/ArtTable';
import { SelectionProvider } from './context/selectionContext';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Art Institute Artworks</h1>
      </header>
      <main className="App-main">
        <SelectionProvider>
          <ArtTable />
        </SelectionProvider>
      </main>
    </div>
  );
}

export default App;
