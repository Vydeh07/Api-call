import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import { getArtworks } from '../api/artworks';
import type { Artwork } from '../types/artwork';
import { useSelection } from '../context/selectionContext';

// Interface for lazy load params
interface LazyLoadParams {
  first: number;
  rows: number;
  page: number;
}

const ArtTable: React.FC = () => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [lazyParams, setLazyParams] = useState<LazyLoadParams>({
    first: 0,
    rows: 20,
    page: 1
  });
  const [selectedArtworks, setSelectedArtworks] = useState<Artwork[]>([]);

  const overlayPanel = useRef<OverlayPanel>(null);
  const { addSelection, removeSelection, isSelected, selectedIds, clearSelection } = useSelection();

  // Load data from API
  const loadData = async (page: number) => {
    setLoading(true);
    try {
      const response = await getArtworks(page);
      setArtworks(response.data);
      setTotalRecords(response.pagination.total);
      setCurrentPage(page);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load data when component mounts
  useEffect(() => {
    loadData(1);
    // Clear any existing selections when component mounts
    setSelectedArtworks([]);
  }, []);

  // Handle page change - IMPORTANT: Always fetch fresh data from server
  const onPage = (event: any) => {
    const newPage = (event.page || 0) + 1;
    setLazyParams(event);
    loadData(newPage); // Always call API for fresh data
  };

  // Handle selection change
  const onSelectionChange = (event: any) => {
    setSelectedArtworks(event.value);
    
    // Update our selection context
    const selectedIds = event.value.map((artwork: Artwork) => artwork.id);
    const currentIds = artworks.map(artwork => artwork.id);
    
    // Add newly selected items
    selectedIds.forEach((id: number) => {
      if (!isSelected(id)) {
        addSelection(id);
      }
    });
    
    // Remove deselected items
    currentIds.forEach((id: number) => {
      if (!selectedIds.includes(id) && isSelected(id)) {
        removeSelection(id);
      }
    });
  };

  // Auto-select rows function
  const autoSelectRows = async (count: number, addToExisting: boolean = false) => {
    let currentPageNum = currentPage;
    let selectedCount = 0;
    let newSelectedArtworks: Artwork[] = [];

    console.log(`Starting auto-select: requesting ${count} rows, current page: ${currentPageNum}`);
    console.log(`Currently selected in DataTable: ${selectedArtworks.length} rows`);
    console.log(`Currently selected in context: ${selectedIds.size} rows`);
    console.log(`Available on current page: ${artworks.filter(artwork => !isSelected(artwork.id)).length} rows`);

    // If not adding to existing, clear context and DataTable selection
    if (!addToExisting) {
      clearSelection(); // Clear context
      setSelectedArtworks([]); // Clear DataTable selection
      console.log('Clearing context and DataTable for fresh selection.');
    } else {
      newSelectedArtworks = [...selectedArtworks]; // Keep existing selections
    }

    // First, select from current page
    for (const artwork of artworks) {
      if (!isSelected(artwork.id)) {
        addSelection(artwork.id);
        newSelectedArtworks.push(artwork);
        selectedCount++;
        console.log(`Selected artwork ${artwork.id}: ${selectedCount}/${count}`);
        if (selectedCount >= count) {
          setSelectedArtworks(newSelectedArtworks);
          overlayPanel.current?.hide();
          console.log(`Auto-select completed: ${selectedCount} rows selected`);
          return; // Exit early if we have enough
        }
      }
    }

    console.log(`Selected ${selectedCount} from current page, need ${count - selectedCount} more`);

    // If we need more rows, fetch next pages
    while (selectedCount < count && currentPageNum < Math.ceil(totalRecords / 20)) {
      currentPageNum++;
      console.log(`Fetching page ${currentPageNum} for more rows`);
      try {
        const response = await getArtworks(currentPageNum);
        console.log(`Page ${currentPageNum} returned ${response.data.length} artworks`);
        
        for (const artwork of response.data) {
          if (!isSelected(artwork.id)) {
            addSelection(artwork.id);
            newSelectedArtworks.push(artwork);
            selectedCount++;
            console.log(`Selected artwork ${artwork.id} from page ${currentPageNum}: ${selectedCount}/${count}`);
            if (selectedCount >= count) {
              setSelectedArtworks(newSelectedArtworks);
              overlayPanel.current?.hide();
              console.log(`Auto-select completed: ${selectedCount} rows selected`);
              return; // Exit early if we have enough
            }
          }
        }
      } catch (error) {
        console.error('Error fetching additional pages:', error);
        break;
      }
    }

    // Update the selection state
    setSelectedArtworks(newSelectedArtworks);
    overlayPanel.current?.hide();
    
    console.log(`Auto-select finished: ${selectedCount} rows selected out of ${count} requested`);
    
    // Show a message if we couldn't select the full amount
    if (selectedCount < count) {
      alert(`Could only select ${selectedCount} rows out of ${count} requested. There might not be enough unselected rows available.`);
    } else {
      alert(`Successfully selected ${selectedCount} rows!`);
    }
  };

  // Custom header template
  const headerTemplate = () => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'flex-end' }}>
        <Button
          icon="pi pi-chevron-down"
          label="Auto Select"
          className="p-button-sm"
          onClick={(e) => overlayPanel.current?.toggle(e)}
        />
      </div>
    );
  };

  return (
    <div className="card">
      <DataTable
        value={artworks}
        lazy={true}
        paginator={true}
        first={lazyParams.first}
        rows={lazyParams.rows}
        totalRecords={totalRecords}
        onPage={onPage}
        loading={loading}
        dataKey="id"
        header={headerTemplate}
        selection={selectedArtworks}
        onSelectionChange={onSelectionChange}
        selectionMode="multiple"
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>

      <OverlayPanel ref={overlayPanel}>
        <div className="p-3">
          <h3>Auto-Select Rows</h3>
          <div className="p-field">
            <input
              type="number"
              placeholder="Select rows..."
              id="rowCount"
              min="1"
              max={totalRecords}
              defaultValue="5"
              style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <input
                type="checkbox"
                id="addToExisting"
                defaultChecked={false}
                style={{ margin: 0 }}
              />
              Add to existing selections
            </label>
          </div>
          <Button
            label="Submit"
            icon="pi pi-check"
            onClick={() => {
              const input = document.getElementById('rowCount') as HTMLInputElement;
              const addToExisting = (document.getElementById('addToExisting') as HTMLInputElement).checked;
              const count = parseInt(input.value) || 5;
              autoSelectRows(count, addToExisting);
            }}
            className="p-button-success"
            style={{ width: '100%' }}
          />
        </div>
      </OverlayPanel>
    </div>
  );
};

export default ArtTable; 