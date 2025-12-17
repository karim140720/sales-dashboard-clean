import React, { useState } from 'react'

/**
 * Creates an HMR-safe context provider that prevents hook call errors
 * and infinite reload loops during development.
 * 
 * Usage:
 * const MyProvider = createHmrProvider(MyContext, initialValue)
 * 
 * @param {React.Context} Context - The context to provide
 * @param {any} initValue - Initial value for the context state
 * @returns {React.FC} A provider component safe for HMR
 */
export function createHmrProvider(Context, initValue) {
  let instance

  return ({ children }) => {
    if (!instance) {
      const ProviderComponent = () => {
        const state = useState(initValue)
        return <Context.Provider value={state}>{children}</Context.Provider>
      }
      instance = <ProviderComponent />
    }
    return instance
  }
}
