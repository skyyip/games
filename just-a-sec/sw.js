// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bb37d0464edf.js');self.addEventListener('install',()=>self.skipWaiting());