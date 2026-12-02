// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4811c5ac214e.js');self.addEventListener('install',()=>self.skipWaiting());