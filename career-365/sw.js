// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bbfe29083091.js');self.addEventListener('install',()=>self.skipWaiting());