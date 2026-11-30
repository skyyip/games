// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0189d2b9ed55.js');self.addEventListener('install',()=>self.skipWaiting());