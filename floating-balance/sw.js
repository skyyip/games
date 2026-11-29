// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-589b23cd605a.js');self.addEventListener('install',()=>self.skipWaiting());