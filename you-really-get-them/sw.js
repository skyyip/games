// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-22e0b0410742.js');self.addEventListener('install',()=>self.skipWaiting());