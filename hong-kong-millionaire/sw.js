// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ff56b52dd2d3.js');self.addEventListener('install',()=>self.skipWaiting());