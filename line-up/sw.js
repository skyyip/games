// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-297b749c6f0f.js');self.addEventListener('install',()=>self.skipWaiting());