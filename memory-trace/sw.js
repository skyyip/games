// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-980a69206d25.js');self.addEventListener('install',()=>self.skipWaiting());