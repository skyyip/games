// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-53efaef4477f.js');self.addEventListener('install',()=>self.skipWaiting());