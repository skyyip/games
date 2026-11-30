// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-682791036466.js');self.addEventListener('install',()=>self.skipWaiting());