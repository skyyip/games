// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-82910b1f01ae.js');self.addEventListener('install',()=>self.skipWaiting());