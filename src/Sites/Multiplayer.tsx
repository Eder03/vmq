import React, { Component } from 'react';
import { Card, Form, Grid, Image, Modal, Button, Label, Input, Segment, Icon, Pagination, Dropdown, Header, List } from 'semantic-ui-react';
import type { DropdownProps, PaginationProps, SemanticICONS } from 'semantic-ui-react';
import axios from 'axios';
import { API_URL, SOCKET_URL } from '../config';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import "../styles/customCss.css"

type MusicEntry = { game: string };
type Client = { id: string; username: string; points: number; skin: string };
type RankedClient = Client & { rank: number };
type Skin = { url: string; name: string };
type Lobby = { name: string; playerCount: number; hasPassword: boolean };
type ChatMessage = { username: string; message: string };
type DropdownOption = { key: string; text: string; value: string };
type Guess = { guess: string | null; isCorrect: boolean | null };
type GameInfo = { game: string; series: string };
type SelectedSong = { video?: string };
type TimerFinishedResult = {
  game: string;
  series: string;
  song: string;
  guesses: { username: string; guess: string; correct: boolean }[];
};

type Props = Record<string, never>;

interface State {
  userGuess: string;
  musicData: MusicEntry[];
  dropdownData: string[];
  video: string;
  selectedsong: SelectedSong;
  guessedSong: string;
  AllPlayerPoints: Record<string, number>;
  roundCount: number;
  dropdownOptions: DropdownOption[];
  roomName: string;
  connectionError: boolean;
  points: number;
  clients: number;
  timerinterval: number;
  username: string;
  showUsernamePopup: boolean;
  connectedClients: Client[];
  showModal: boolean;
  winnerUsernames: string;
  winnerPoints: number;
  skin: number;
  countdownPlaying: boolean;
  remainingTime: number;
  loadingNextSong: boolean;
  timerInterval: ReturnType<typeof setInterval> | null;
  timerStart: number;
  circleProgress: number;
  isPaused: boolean;
  currentRound: number;
  maxRounds: number;
  gameBefore: '' | GameInfo;
  songBefore: string;
  guesses: Record<string, Guess>;
  showStartButton: boolean;
  winners: string[];
  winnerInfo: string;
  message: string;
  chatMessages: ChatMessage[];
  selectedSkin: string;
  skins: Skin[];
  activePage: number;
  itemsPerPage: number;
  showVideo: boolean;
  timerFinished: boolean;
  volume: number;
  showLobbyModal: boolean;
  availableLobbies: Lobby[];
  newLobbyName: string;
  newLobbyPassword: string;
  newLobbyRounds: number | string;
  joinPassword: string;
  animatingPlayerIds: string[];
  showWinnerPodium: boolean;
  winnersList: RankedClient[];
  previousClients: Client[];
  guessLocked?: boolean;
}

export default class ApiForm extends Component<Props, State> {
  socket: Socket;
  messagesEnd: HTMLDivElement | null = null;

  constructor(props: Props) {
    super(props);

    this.state = {
      userGuess: '',
      // shortcut: startet als {} statt [], resolve in step 2
      musicData: {} as MusicEntry[],
      dropdownData: [],
      video: '',
      selectedsong: {},
      guessedSong: '',
      AllPlayerPoints: {},
      roundCount: 0,

      dropdownOptions: [],
      roomName: 'public_server',
      connectionError: false,
      points: 0,
      clients: 0,
      timerinterval: 0,
      username: '',
      showUsernamePopup: true,
      connectedClients: [],
      showModal: false,
      winnerUsernames: '',
      winnerPoints: 0,
      skin: 0,
      countdownPlaying: false,
      remainingTime: 20,
      loadingNextSong: false,
      timerInterval: null,
      timerStart: 20,
      circleProgress: 0, // Neue Zustand für die Kreisanimation
      isPaused: false, // Neue Zustand für den Pause-Status
      currentRound: 0,
      maxRounds: 0,
      gameBefore: '',
      songBefore: '',
      guesses: {},
      showStartButton: true,
      winners: [],
      winnerInfo: '',
      message: '',
      chatMessages: [],
      selectedSkin: '',
      skins: [],
      activePage: 1,
      itemsPerPage: 6,
      showVideo: false,
      timerFinished: false,
      volume: 10,

      showLobbyModal: false,
      availableLobbies: [],
      newLobbyName: '',
      newLobbyPassword: '',
      newLobbyRounds: 20,
      joinPassword: '',

      // ... in den State einfügen
animatingPlayerIds: [], 
showWinnerPodium: false,
winnersList: [],
previousClients: [],



    };

    //this.socket = io('localhost:5002');
    this.socket = io(SOCKET_URL);
    this.startGame = this.startGame.bind(this);

    this.handleUsernameSubmit = this.handleUsernameSubmit.bind(this);
  }

  applyVolumeToIframe = () => {
    const iframe = document.getElementById('youtube-video') as HTMLIFrameElement | null;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(JSON.stringify({
        event: 'command',
        func: 'setVolume',
        args: [this.state.volume]
      }), '*');
    }
  }

  handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    this.setState({ volume: newVolume }, () => {
      this.applyVolumeToIframe();
    });
  };

  componentDidUpdate(prevProps: Props, prevState: State) {
    if (prevState.chatMessages.length !== this.state.chatMessages.length) {
        this.scrollToBottom();
    }

    // PUNKTE-ANIMATION LOGIK
    if (prevState.connectedClients !== this.state.connectedClients) {
        const newAnimatingIds = this.state.connectedClients
            .filter(client => {
                const prevClient = prevState.connectedClients.find(c => c.id === client.id);
                return prevClient && client.points > prevClient.points;
            })
            .map(p => p.id);

        if (newAnimatingIds.length > 0) {
            this.setState(state => ({
                animatingPlayerIds: [...state.animatingPlayerIds, ...newAnimatingIds]
            }));

            newAnimatingIds.forEach(id => {
                setTimeout(() => {
                    this.setState(state => ({
                        animatingPlayerIds: state.animatingPlayerIds.filter(itemId => itemId !== id)
                    }));
                }, 1500);
            });
        }
    }

    if (JSON.stringify(prevState.selectedsong) !== JSON.stringify(this.state.selectedsong)) {
        let attempts = 0;
        const volumeRetryInterval = setInterval(() => {
            this.applyVolumeToIframe();
            attempts++;
            if (attempts >= 5) clearInterval(volumeRetryInterval);
        }, 500);
    }
}

  componentDidMount() {

    this.fetchInitialData();
    this.setupSocketListeners();
  }

  componentWillUnmount() {
    clearInterval(this.state.timerInterval ?? undefined);
  }


  fetchInitialData() {
    axios.get(`${API_URL}/getAll`)
      .then(res => {
        this.setState({ musicData: res.data });

        for (let i = 0; i < this.state.musicData.length; i++) {
          this.state.dropdownData.push(this.state.musicData[i].game);
        }

        for (let j = 0; j < this.state.dropdownData.length; j++) {
          this.state.dropdownOptions.push({ key: this.state.dropdownData[j], text: this.state.dropdownData[j], value: this.state.dropdownData[j] });
        }
      })
      .catch(function (error) {
        console.log(error);
      });


    axios.get('https://raw.githubusercontent.com/Eder03/vmq_skins/main/skins.json')
      .then(res => {
        this.setState({ skins: res.data });
      })
      .catch(function (error) {
        console.log(error);
      });

  }

  setupSocketListeners() {
    this.socket.on('updatePoints', (clients: Client[]) => {
      this.setState({ connectedClients: clients });
    });

    this.socket.on('updateClients', (clients: Client[]) => {
    this.setState({ 
        connectedClients: clients, // Das hier rendert die Karten
        clients: clients.length 
    });
});

    // selectedSong enthält nur { video }; die Lösung kommt erst mit timerFinished (F08)
    this.socket.on('gameStarted', (selectedSong: SelectedSong, maxRounds: number) => {
      this.setState({ selectedsong: selectedSong, loadingNextSong: false, guessLocked: false });
      this.setState({ maxRounds: maxRounds });
      this.setState(prevState => ({
        roundCount: prevState.roundCount + 1
      }));
      this.resetGuesses()
      this.resetDropdown();
    });

    this.socket.on('nextSongLoaded', (selectedSong: SelectedSong) => {

      this.setState({ selectedsong: selectedSong, loadingNextSong: false });
      this.setState(prevState => ({
        roundCount: prevState.roundCount + 1
      }));
      this.resetGuesses()
      this.resetDropdown();
    });

    this.socket.on('winnerAnnounced', () => {
    const sorted = [...this.state.connectedClients].sort((a, b) => b.points - a.points);
    let currentRank = 1;
    const rankedList = sorted.map((p, i) => {
        if (i > 0 && p.points < sorted[i - 1].points) currentRank = i + 1;
        return { ...p, rank: currentRank };
    });

    this.setState({
        winnersList: rankedList,
        showWinnerPodium: true,
        showVideo: false,
        countdownPlaying: false
    });
});



    this.socket.on('startTimer', ({ remainingTime }: { remainingTime: number }) => {
      this.setState({ remainingTime, countdownPlaying: true, timerFinished: false });
      this.startTimerAnimation();
      this.resetGuesses()
      this.resetDropdown();
    });

    this.socket.on('updateTimer', ({ remainingTime }: { remainingTime: number }) => {
      this.setState({ remainingTime });
    });

    this.socket.on('timerFinished', (result?: TimerFinishedResult) => {
      this.setState({ countdownPlaying: false, loadingNextSong: true, timerFinished: true, guessLocked: true });
      if (!result) return;
      const guesses: Record<string, Guess> = {};
      result.guesses.forEach(g => { guesses[g.username] = { guess: g.guess, isCorrect: g.correct }; });
      this.setState({
        gameBefore: { game: result.game, series: result.series },
        songBefore: result.song,
        guesses
      });
    });

    this.socket.on('nextSongLoading', () => {
      this.setState({ remainingTime: 7 });
      setTimeout(() => {
        this.setState({ countdownPlaying: true });
      }, 7000);
    });

    // Während der Runde nur der Status, kein Tipp-Text (F38)
    this.socket.on('guessStatus', ({ username }: { username: string }) => {
      this.updateGuesses(username, null, null);
    });

    this.socket.on('resetGameState', () => {
      this.resetGameState();
    });

    this.socket.on('hideStartButton', () => {
      this.setState({ showStartButton: false });
    });

    this.socket.on('resetPoints', () => {
      this.resetPoints();
    });

    this.socket.on('receiveMessage', (message: ChatMessage) => {
      this.setState(prevState => ({
        chatMessages: [...prevState.chatMessages, message]
      }));
    });

    // In setupSocketListeners hinzufügen:
this.socket.on('lobbyCreated', ({ roomName }: { roomName: string }) => {
        this.setState({ 
            showLobbyModal: false, 
            roomName: roomName 
        });
        // Hinweis: Das updateClients kommt separat vom Server und füllt connectedClients
    });

this.socket.on('lobbyList', (lobbies: Lobby[]) => {
    this.setState({ availableLobbies: lobbies });
});

this.socket.on('error_message', (msg: string) => {
    alert(msg); // Einfaches Feedback für den User
});

  }

  updateGuesses = (username: string, guess: string | null, isCorrect: boolean | null) => {
    this.setState(prevState => ({
      guesses: {
        ...prevState.guesses,
        [username]: { guess, isCorrect }
      }
    }));
  };

  resetGuesses = () => {
    this.setState({ guesses: {} });
  };

  resetDropdown = () => {
    this.setState({ userGuess: '' });
  };

  handleSendMessage = () => {
    const message = { username: this.state.username, message: this.state.message };
    this.socket.emit('sendMessage', message);
    this.setState({ message: '' });
  };

  handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({ message: e.target.value });
  };

  handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      this.handleSendMessage();
    }
  };

  renderWinnerPodium() {
    const podiumPlayers = this.state.winnersList.filter(p => p.rank <= 3);
    const remainingPlayers = this.state.winnersList.filter(p => p.rank > 3);

    return (
        <div className="game-container podium-active" style={{ padding: '20px', textAlign: 'center' }}>
            <Header as="h1" inverted style={{ fontSize: '3.5em', marginBottom: '20px' }}>Endergebnis</Header>
            <div className="podium-container">
                {podiumPlayers.map((player) => {
                    let stepClass = 'step-bronze';
                    if (player.rank === 1) stepClass = 'step-gold';
                    else if (player.rank === 2) stepClass = 'step-silver';

                    return (
                        <div key={player.id} className={`podium-step ${stepClass}`}>
                            {/* shortcut: "crown" fehlt in SemanticICONS, resolve in step 2 */}
                            {player.rank === 1 && <Icon name={"crown" as SemanticICONS} className="winner-crown" />}
                            <Image src={player.skin} className="podium-avatar" style={{ margin: '0 auto' }} />
                            <div className="podium-name">{player.username}</div>
                            <div className="podium-points">{player.points} Pkt.</div>
                            <div className="podium-rank-number">{player.rank}</div>
                        </div>
                    );
                })}
            </div>

            {remainingPlayers.length > 0 && (
                <Segment className="ranking-list-segment" style={{backgroundColor: '#1a1a1d', maxWidth: '600px', margin: '0 auto'}}>
                    <List selection relaxed inverted>
                        {remainingPlayers.map(p => (
                            <List.Item key={p.id} className="ranking-item-compact">
                                <Grid verticalAlign="middle">
                                    <Grid.Column width={2}><strong>{p.rank}.</strong></Grid.Column>
                                    <Grid.Column width={10} textAlign="left">
                                        <Image avatar src={p.skin} /> {p.username}
                                    </Grid.Column>
                                    <Grid.Column width={4} textAlign="right">{p.points} Pkt.</Grid.Column>
                                </Grid>
                            </List.Item>
                        ))}
                    </List>
                </Segment>
            )}

            {/* NEUSTART BUTTON - Nur für den Host sichtbar */}
            {this.state.connectedClients.length > 0 && this.state.connectedClients[0].id === this.socket.id && (
                <div style={{ marginTop: '40px' }}>
                    <Button 
    size="huge" 
    color="green" 
    icon="refresh" 
    content="Zurück zur Lobby" 
    onClick={() => {
        // Wir sagen dem Server: "Setz alles auf Null"
        this.socket.emit('resetGameAndPoints'); 
    }} 
/>
                </div>
            )}
        </div>
    );
}




  startTimerAnimation = () => {
    this.setState({ isPaused: false })
    const { timerStart } = this.state;
    const intervalDuration = 1000 / timerStart;
    this.setState({ showVideo: false })

    const timerInterval = setInterval(() => {
      const { remainingTime, countdownPlaying } = this.state;

      if (countdownPlaying && remainingTime > 0) {
        const timePercentage = (remainingTime / timerStart) * 100;
        const circleProgress = 2 * Math.PI * 45 * (1 - timePercentage / 100);
        this.setState({ circleProgress });
      } else {
        clearInterval(timerInterval);
        this.setState({ circleProgress: 2 * Math.PI * 45 });

        this.setState({ showVideo: true });
        this.setState({ isPaused: true })

      }
    }, intervalDuration);

    this.setState({ timerInterval });
  };

  scrollToBottom = () => {
    // shortcut: Ref ist nach dem Mount gesetzt, resolve in step 2
    this.messagesEnd!.scrollIntoView({ behavior: 'smooth' });
  };

  handleUsernameSubmit = () => {

    this.setState({
      showUsernamePopup: false,
      showLobbyModal: true
    });
    this.socket.emit('getLobbies');
  };


  joinLobby = (roomName: string, providedPassword: string | null = null) => {
    const { username, selectedSkin, joinPassword } = this.state;
    const password = providedPassword || joinPassword;

    this.socket.emit('joinLobby', { 
        roomName, 
        password: password, 
        username, 
        skin: selectedSkin 
    });
    
    // UI umschalten: Lobby-Modal schließen, Spiel anzeigen
    this.setState({ 
        showLobbyModal: false, 
        roomName: roomName 
    });
};

  createLobby = () => {
    const { newLobbyName, newLobbyPassword, newLobbyRounds, username, selectedSkin } = this.state;
    
    if(!newLobbyName) return alert("Bitte Lobby-Namen eingeben");

    // UI sofort umschalten (wie bei joinLobby)
    this.setState({ 
        showLobbyModal: false, 
        roomName: newLobbyName 
    });

    // Daten an Server senden
    this.socket.emit('createLobby', { 
        roomName: newLobbyName, 
        password: newLobbyPassword, 
        rounds: newLobbyRounds,
        username: username,    
        skin: selectedSkin     
    });
};

  // Ein Tipp pro Runde: sofort an den Server, danach gesperrt
  onChangeDropdown = (e: React.SyntheticEvent<HTMLElement>, { value }: DropdownProps) => {
    if (this.state.guessLocked || !value) return;
    // shortcut: single-select Dropdown liefert string, resolve in step 2
    this.setState({ userGuess: value as string, guessLocked: true });
    this.socket.emit('userGuess', { guess: value });
  };

  onSubmit() { }

  startGame() {
    this.socket.emit('resetGameAndPoints');
    this.socket.emit('startGameAndHideButton');
    this.socket.emit('startGame');
    this.setState({ showStartButton: false });
  }

  resetGameState = () => {
    this.setState({
        showWinnerPodium: false, // WICHTIG: Schließt das Podium bei jedem
        winnersList: [],
        roundCount: 0,
        points: 0,
        userGuess: '',
        guesses: {},
        showVideo: false,
        showStartButton: true, // Zeigt dem Host wieder den "Start Game" Button
        countdownPlaying: false,
        isPaused: false,
        circleProgress: 0,
        selectedsong: {},
        guessLocked: false
    });
  }

  resetPoints = () => {
    this.setState({
      points: 0
    });
  }

  // shortcut: nur aufgerufen wenn gameBefore !== '', resolve in step 2
  renderResult() {
    return (
      <div style={{ marginTop: '5px', width: '300px', backgroundColor: "#1a1a1d" }}>
        <Segment compact style={{ backgroundColor: "#36343B", color: "#FFFFF0" }}>
          <Label style={{ backgroundColor: "#2b2b33", color: "#FFFFF0" }}>Last game info</Label>
          <br />
          <br />
          <b>Game: </b> {(this.state.gameBefore as GameInfo).game}
          <br />
          <br />
          <b>Gameseries: </b> {(this.state.gameBefore as GameInfo).series}
          <br />
          <br />
          <b>Song: </b> {this.state.songBefore}
        </Segment>
      </div>
    );
  }

  handleSkinSelect = (skinUrl: string) => {
    this.setState({ selectedSkin: skinUrl });
  };

  handlePageChange = (e: React.MouseEvent<HTMLAnchorElement>, { activePage }: PaginationProps) => {
    // shortcut: Pagination liefert hier immer number, resolve in step 2
    this.setState({ activePage: activePage as number });
  };





  render() {

    
  const {showWinnerPodium, animatingPlayerIds, username, activePage, itemsPerPage, skins, selectedSkin, message, chatMessages, winnerInfo, guesses, countdownPlaying, remainingTime, selectedsong, connectedClients, showModal, circleProgress, isPaused, roundCount, maxRounds, showLobbyModal, showUsernamePopup, availableLobbies } = this.state;
  console.log("RENDER - Clients:", connectedClients, "LobbyModal:", showLobbyModal);

  const isHost = connectedClients.length > 0 && connectedClients[0].id === this.socket.id;

  const circleStyle = {
    transition: 'stroke-dashoffset 1s ease-in-out',
    strokeDasharray: `${2 * Math.PI * 45}`,
    strokeDashoffset: circleProgress,
    transform: 'rotate(-90deg)',
    transformOrigin: 'center',
  };

  const indexOfLastItem = activePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSkins = skins.slice(indexOfFirstItem, indexOfLastItem);

  const renderResultElement = this.state.gameBefore !== '' ? this.renderResult() : null;

  // PHASE 1: Username & Skin Auswahl
  if (showWinnerPodium) return this.renderWinnerPodium();
  if (showUsernamePopup) {
    return (
      <Modal open={true} size="tiny">
        <Modal.Header>Bitte wählen Sie einen Skin und Benutzernamen:</Modal.Header>
        <Modal.Content>
          <Grid centered columns={3}>
            <Grid.Row>
              {currentSkins.map((skin, index) => (
                <Grid.Column key={index}>
                  <Card
                    onClick={() => this.handleSkinSelect(skin.url)}
                    style={{
                      cursor: 'pointer',
                      border: selectedSkin === skin.url ? '2px solid green' : 'none',
                      height: '200px',
                      width: '250px',
                    }}
                  >
                    <div style={{ height: '150px', overflow: 'hidden' }}>
                      <Image src={skin.url} style={{ width: '250px', height: '150px', objectFit: 'cover' }} />
                    </div>
                    <Card.Content>
                      <Card.Header>{skin.name}</Card.Header>
                    </Card.Content>
                  </Card>
                </Grid.Column>
              ))}
            </Grid.Row>
          </Grid>
          <Grid centered style={{ marginTop: '20px' }}>
            <Pagination totalPages={Math.ceil(skins.length / itemsPerPage)} activePage={activePage} onPageChange={this.handlePageChange} />
          </Grid>
          <Form style={{ marginTop: '30px' }}>
            <Input placeholder="Benutzername" value={username} onChange={(e) => this.setState({ username: e.target.value })} fluid />
            <Button primary onClick={this.handleUsernameSubmit} style={{ marginTop: '10px' }}>Bestätigen</Button>
          </Form>
        </Modal.Content>
      </Modal>
    );
  }

  // PHASE 2: Lobby Auswahl / Erstellen
  if (showLobbyModal) {
    return (
      <Modal open={true} size="large">
        <Modal.Header>Lobby-Auswahl</Modal.Header>
        <Modal.Content scrolling>
          <Grid columns={2} divided stackable>
            <Grid.Column>
              <h3>Lobby erstellen</h3>
              <Form>
                <Form.Input label="Lobby Name" placeholder="Cool Room" onChange={e => this.setState({ newLobbyName: e.target.value })} />
                <Form.Input label="Passwort (optional)" type="password" onChange={e => this.setState({ newLobbyPassword: e.target.value })} />
                <Form.Input label="Runden" type="number" defaultValue={20} onChange={e => this.setState({ newLobbyRounds: e.target.value })} />
                <Button color="green" onClick={this.createLobby} fluid>Erstellen & Beitreten</Button>
              </Form>
            </Grid.Column>
            <Grid.Column>
              <h3>Verfügbare Lobbys</h3>
              {availableLobbies.length === 0 ? <p>Keine Lobbys verfügbar.</p> : 
                availableLobbies.map(lobby => (
                <Segment key={lobby.name} clearing>
                  <strong>{lobby.name}</strong> ({lobby.playerCount} Spieler)
                  {lobby.hasPassword && <Icon name="lock" style={{ marginLeft: '5px' }} />}
                  <Button floated="right" primary onClick={() => this.joinLobby(lobby.name)}>Beitreten</Button>
                  {lobby.hasPassword && (
                    <Input size="mini" floated="right" placeholder="PW" type="password" onChange={e => this.setState({ joinPassword: e.target.value })} style={{width: '80px', marginRight: '5px'}}/>
                  )}
                </Segment>
              ))}
            </Grid.Column>
          </Grid>
        </Modal.Content>
      </Modal>
    );
  }

  // PHASE 3: Das eigentliche Spiel
  return (
    <div className="game-container">
      <div className="round-info-container">
        {roundCount > 0 && <Label style={{ backgroundColor: "#2b2b33", color: "#FFFFF0" }}>Round {roundCount} of {maxRounds}</Label>}
      </div>

      <div className="volume-control-container">
        <Icon name={this.state.volume === 0 ? 'volume off' : 'volume up'} style={{ color: '#FFFFF0', marginRight: '8px' }} />
        <input type="range" min="0" max="100" className="volume-slider" value={this.state.volume} onChange={this.handleVolumeChange} />
        <span className="volume-text">{this.state.volume}%</span>
      </div>

      <Grid centered>
        <Grid.Row>
          <Grid.Column width={8} textAlign="center">
            {!isPaused && (
              <div className="timer-box">
                <svg viewBox="0 0 100 100" className='circle-svg'>
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#ee4d40" strokeWidth="10" strokeLinecap="round" style={circleStyle}></circle>
                  <text x="50" y="50" className="timer-text">{countdownPlaying ? remainingTime : 'Paused'}</text>
                </svg>
              </div>
            )}
            <iframe
              id="youtube-video"
              title="youtube-video"
              className={this.state.showVideo ? "video-frame-visible" : "video-frame-hidden"}
              src={`${selectedsong.video}${selectedsong.video?.includes('?') ? '&' : '?'}enablejsapi=1&version=3`}
              frameBorder="0" allow="autoplay; encrypted-media;"
            ></iframe>
          </Grid.Column>
        </Grid.Row>

        <Grid.Row>
          <Grid.Column width={8}>
            <Dropdown
              placeholder="Select Game" fluid selection search inverted
              options={this.state.dropdownOptions}
              value={this.state.userGuess}
              onChange={this.onChangeDropdown}
              disabled={this.state.guessLocked}
              className="guess-dropdown"
              style={{ backgroundColor: "#36343B", color: "#FFFFF0" }}
            />
          </Grid.Column>
        </Grid.Row>

        <Grid.Row style={{ marginTop: '20px' }}>
          {connectedClients.map((client, index) => {
            const isAnimating = animatingPlayerIds.includes(client.id);
            return (

            <Card key={index} className="player-card-container" style={{ width: '250px', backgroundColor: "#36343B", border: '2.2px solid #ee4d40', margin: '12px', boxShadow: "none" }}>
              {isAnimating && (
                <div key={`anim-${client.id}-${client.points}`} className="points-animation">+1</div>
            )}
              <div style={{ height: '250px', overflow: 'hidden', backgroundColor: "#FFFFF0" }}>
                <Image src={client.skin} style={{ width: '250px', height: '250px', objectFit: 'cover' }} />
              </div>
              <Card.Content>
                <Card.Header style={{ color: "#FFFFF0" }}>{client.username}</Card.Header>
                <Card.Description><h2 style={{ color: "#FFFFF0" }}>Punkte: {client.points}</h2></Card.Description>
              </Card.Content>
              {guesses[client.username] && (
                <Label pointing color={guesses[client.username].isCorrect === null ? 'grey' : guesses[client.username].isCorrect ? 'green' : 'red'}>
                  {guesses[client.username].guess ?? 'Tipp abgegeben'}
                </Label>
              )}
            </Card>
  )})}
        </Grid.Row>

        {this.state.showStartButton && isHost &&(
          <Grid.Row>
            <Button content="Start Game" color="green" onClick={this.startGame} style={{ backgroundColor: "#ee4d40" }} />
          </Grid.Row>
        )}
      </Grid>

      <Grid.Row className="chat-window">
        <div className="chat-messages-container">
          {chatMessages.map((msg, index) => (
            <div key={index}><strong>{msg.username}:</strong> {msg.message}</div>
          ))}
          <div ref={(el) => { this.messagesEnd = el; }}></div>
        </div>
        <Form onSubmit={this.handleSendMessage} style={{ display: 'flex', padding: '10px', backgroundColor: "#36343B" }}>
          <Input placeholder='Nachricht...' value={message} onChange={(e) => this.setState({ message: e.target.value })} style={{ flex: '1' }} />
          <Button type='submit' icon><Icon name='send' /></Button>
        </Form>
      </Grid.Row>

      <Modal open={showModal} onClose={() => this.setState({ showModal: false })}>
        <Modal.Header>Spiel beendet</Modal.Header>
        <Modal.Content><p>{winnerInfo}</p></Modal.Content>
        <Modal.Actions><Button onClick={() => this.setState({ showModal: false })}>Schließen</Button></Modal.Actions>
      </Modal>

      {renderResultElement && <div className="result-modal">{renderResultElement}</div>}
    </div>
  );
}

}