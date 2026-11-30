// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5fed306f5d6f.js');self.addEventListener('install',()=>self.skipWaiting());