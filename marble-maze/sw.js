// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-268d3717176e.js');self.addEventListener('install',()=>self.skipWaiting());