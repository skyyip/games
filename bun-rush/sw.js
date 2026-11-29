// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-25112c3beca0.js');self.addEventListener('install',()=>self.skipWaiting());