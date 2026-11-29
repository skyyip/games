// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0df3d3b24f85.js');self.addEventListener('install',()=>self.skipWaiting());