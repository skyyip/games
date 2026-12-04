// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3a176d975217.js');self.addEventListener('install',()=>self.skipWaiting());