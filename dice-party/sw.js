// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-235f12599c7a.js');self.addEventListener('install',()=>self.skipWaiting());