@echo off
set "PATH=D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\bin;%PATH%"
"D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\bin\mvn.cmd" -s "D:\vibe_coding\stylematch\maven\apache-maven-3.9.9\conf\settings.xml" spring-boot:run "-Dspring-boot.run.profiles=mysql"
