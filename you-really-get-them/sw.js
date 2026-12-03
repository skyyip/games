// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1f033b495931.js');self.addEventListener('install',()=>self.skipWaiting());