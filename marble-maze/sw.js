// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-016f8ef718b0.js');self.addEventListener('install',()=>self.skipWaiting());