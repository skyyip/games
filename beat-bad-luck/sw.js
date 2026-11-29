// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-24fe0c0b20ac.js');self.addEventListener('install',()=>self.skipWaiting());