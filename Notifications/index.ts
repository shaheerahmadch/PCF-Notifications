import { IInputs, IOutputs } from "./generated/ManifestTypes";
import "./style.css";

export class Notifications implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private _container: HTMLElement;
    private _notificationTitle: string;
    private _notificationBody: string;
    private _progressColor: string;
    private _notificationImage: string;
    private _style: string;
    private _notificationTimeout: number;
    private _initialized: boolean;
    private _notifyOutput: () => void;
    private _notificationCount: number;
    /**
     * Empty constructor.
     */
    constructor() {
    }

    /**
     * Used to initialize the control instance. Controls can kick off remote server calls and other initialization actions here.
     * Data-set values are not initialized here, use updateView.
     * @param context The entire property bag available to control via Context Object; It contains values as set up by the customizer mapped to property names defined in the manifest, as well as utility functions.
     * @param notifyOutputChanged A callback method to alert the framework that the control has new outputs ready to be retrieved asynchronously.
     * @param state A piece of data that persists in one session for a single user. Can be set at any point in a controls life cycle by calling 'setControlState' in the Mode interface.
     * @param container If a control is marked control-type='standard', it will receive an empty div element within which it can render its content.
     */
    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void, state: ComponentFramework.Dictionary, container: HTMLDivElement): void {
        this._container = container;
        this._notifyOutput = notifyOutputChanged;
    }

    /**
     * Called when any value in the property bag has changed. This includes field values, data-sets, global values such as container height and width, offline status, control metadata values such as label, visible, etc.
     * @param context The entire property bag available to control via Context Object; It contains values as set up by the customizer mapped to names defined in the manifest, as well as utility functions
     */
    public updateView(context: ComponentFramework.Context<IInputs>): void {
        this._notificationTitle = context.parameters.Title.raw ? context.parameters.Title.raw : '';
        if (this._initialized && this._notificationTitle != '') {
            this._progressColor = context.parameters.ProgressStyle.raw ? context.parameters.ProgressStyle.raw : '';
            this._notificationBody = context.parameters.Body.raw ? context.parameters.Body.raw : '';
            this._notificationImage = context.parameters.ImageUrl.raw ? context.parameters.ImageUrl.raw : '';
            this._notificationImage = context.parameters.ImageUrl.raw ? context.parameters.ImageUrl.raw : '';
            this._notificationTimeout = context.parameters.Timeout.raw ? context.parameters.Timeout.raw : 2000;
            this._style = context.parameters.CardStyle.raw ? context.parameters.CardStyle.raw : '';
            const notificationData = [
                {
                    title: this._notificationTitle,
                    body: this._notificationBody,
                    imgUrl: this._notificationImage  // Specific image URL for the first notification
                }
            ];

            notificationData.forEach((data, index) => {
                setTimeout(() => {
                    createNotification(data.title, data.body, data.imgUrl);
                }, 1000 + 5000 * index); // Increase delay for each notification
            });

            const createNotification = (title: string, body: string, imgUrl: string) => {
                // Create notification element
                const notification = document.createElement('div');
                notification.className = 'notification hidden'; // Start hidden to manage transition
                notification.innerHTML = `
                    <div class="innernoti" style="${this._style}">
            <img src="${imgUrl}" alt="Icon" class="notification-icon">
            <div class="text-content">
                <div class="notification-header">
                    <span class="notification-title">${title}</span>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="notification-body">${body}</div>
                <div class="progress-bar"style="${this._progressColor}"></div> <!-- Progress bar element -->
            </div>
        </div>
                `;

                this._container.appendChild(notification);
                // let innerNotiItem = document.querySelector('.innernoti') as HTMLElement;
                // let notificationTitle = document.querySelector('.notification-title') as HTMLElement;
                // if(innerNotiItem && notificationTitle){
                //     console.log(innerNotiItem.style.backgroundColor)
                //     console.log(this.lightOrDark(   innerNotiItem.style.backgroundColor))
                //     notificationTitle.style.color = this.lightOrDark(   innerNotiItem.style.backgroundColor)==='dark' ? 'white':'black';
                // }

                // Show notification with a delay to allow CSS transition
                setTimeout(() => {
                    notification.classList.remove('hidden');
                }, 100);

                let hideTimeout: number;
                let startTime = Date.now();

                const setHideTimeout = () => {
                    hideTimeout = setTimeout(() => {
                        removeNotification(notification); // Ensure smooth fading before removal
                    }, this._notificationTimeout) as unknown as number;
                };

                const clearHideTimeout = () => {
                    clearTimeout(hideTimeout);
                };

                // Start hide timeout
                setHideTimeout();

                // Pause timer on hover
                notification.addEventListener('mouseover', clearHideTimeout);
                notification.addEventListener('mouseout', () => {
                    startTime = Date.now(); // Reset start time on mouseout
                    setHideTimeout();
                });

                // Close button functionality
                notification.querySelector('.close-btn')?.addEventListener('click', () => {
                    clearHideTimeout();
                    removeNotification(notification); // Remove from DOM after transition
                });

                const progressBar = notification.querySelector('.progress-bar') as HTMLElement;

                const updateProgress = () => {
                    const elapsed = Date.now() - startTime;
                    const remaining = Math.max(this._notificationTimeout - elapsed, 0);
                    const width = (remaining / this._notificationTimeout) * 100;
                    progressBar.style.width = width + '%';

                    if (remaining > 0) {
                        requestAnimationFrame(updateProgress);
                    }
                };

                // Start progress update
                requestAnimationFrame(updateProgress);

                const removeNotification = (notification: HTMLDivElement) => {
                    notification.classList.add('hidden');
                    setTimeout(() => {
                        if (notification.parentNode) {
                            notification.parentNode.removeChild(notification);
                        }
                    }, 500);
                };
            };
        }
        this._initialized = true;
    }
    
    /**
     * It is called by the framework prior to a control receiving new data.
     * @returns an object based on nomenclature defined in manifest, expecting object[s] for property marked as "bound" or "output"
     */
    public getOutputs(): IOutputs {
        return {
            NoticationCount: this._notificationCount
        };
    }

    /**
     * Called when the control is to be removed from the DOM tree. Controls should use this call for cleanup.
     * i.e. cancelling any pending remote calls, removing listeners, etc.
     */
    public destroy(): void {
        // Add code to cleanup control if necessary
    }
}
