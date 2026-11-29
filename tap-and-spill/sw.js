// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-514e1e38b52a.js');self.addEventListener('install',()=>self.skipWaiting());