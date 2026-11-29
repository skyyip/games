// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d3132181e61a.js');self.addEventListener('install',()=>self.skipWaiting());