// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-59370d3bfb1d.js');self.addEventListener('install',()=>self.skipWaiting());