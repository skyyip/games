// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-28d3558febfb.js');self.addEventListener('install',()=>self.skipWaiting());