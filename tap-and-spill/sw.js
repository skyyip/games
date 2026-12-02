// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-eb2c448d784c.js');self.addEventListener('install',()=>self.skipWaiting());