// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-eb03f869adcc.js');self.addEventListener('install',()=>self.skipWaiting());