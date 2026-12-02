// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-879d0045c0b4.js');self.addEventListener('install',()=>self.skipWaiting());