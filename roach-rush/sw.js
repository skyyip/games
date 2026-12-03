// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-798229c62cce.js');self.addEventListener('install',()=>self.skipWaiting());