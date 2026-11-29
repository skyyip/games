// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bf61dc654dae.js');self.addEventListener('install',()=>self.skipWaiting());