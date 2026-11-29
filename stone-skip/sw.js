// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ee416b6588ef.js');self.addEventListener('install',()=>self.skipWaiting());