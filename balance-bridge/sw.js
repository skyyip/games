// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f18a50b12c81.js');self.addEventListener('install',()=>self.skipWaiting());