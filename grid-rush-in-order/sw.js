// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-dee271eff423.js');self.addEventListener('install',()=>self.skipWaiting());