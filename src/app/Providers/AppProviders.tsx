'use client'

import { ReactNode } from 'react';

import { LoadingProvider } from '../../Context/context/LoadingContext';
import { CanvasProvider } from '../../Context/context/CanvasContext';
import { GlobalProvider } from '../../Context/GlobalContext';
import { Provider } from 'react-redux';
import { store, persistor } from '../../../store/store';
import { PersistGate } from 'redux-persist/integration/react';
import { FoldersProvider } from '../../Context/context/FoldersContext';

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      {/* Children are passed as a function so pages are sent with their content
          straight away. Gating them until the saved bag loads meant every page
          arrived as just a logo, which review tools and search engines can't read. */}
      <PersistGate persistor={persistor}>
        {() => (
          <FoldersProvider>
            <GlobalProvider>
              <LoadingProvider>
                <CanvasProvider>
                  {children}
                </CanvasProvider>
              </LoadingProvider>
            </GlobalProvider>
          </FoldersProvider>
        )}
      </PersistGate>
    </Provider>
  );
}
